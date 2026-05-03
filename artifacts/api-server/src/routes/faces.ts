import { Router, type IRouter, type Request, type Response, type NextFunction } from "express";
import cookieParser from "cookie-parser";
import { db } from "@workspace/db";
import { faces, persons, contentItems, galleryImages, rejectedPairs } from "@workspace/db/schema";
import { eq, sql, or, and } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router: IRouter = Router();

router.use(cookieParser() as unknown as (req: Request, res: Response, next: NextFunction) => void);

function cosineDistance(a: number[], b: number[]): number {
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    magA += a[i] * a[i];
    magB += b[i] * b[i];
  }
  if (magA === 0 || magB === 0) return 1;
  return 1 - dot / (Math.sqrt(magA) * Math.sqrt(magB));
}

function runDbscan(points: { id: number; descriptor: number[] }[], eps: number, minPts: number): Map<number, number> {
  const n = points.length;
  const labels = new Map<number, number>();
  let clusterId = 0;

  function regionQuery(idx: number): number[] {
    const neighbors: number[] = [];
    for (let i = 0; i < n; i++) {
      if (i !== idx && cosineDistance(points[idx].descriptor, points[i].descriptor) <= eps) {
        neighbors.push(i);
      }
    }
    return neighbors;
  }

  function expandCluster(idx: number, neighbors: number[], cId: number) {
    labels.set(points[idx].id, cId);
    let i = 0;
    while (i < neighbors.length) {
      const ni = neighbors[i];
      if (!labels.has(points[ni].id)) {
        labels.set(points[ni].id, cId);
        const newNeighbors = regionQuery(ni);
        if (newNeighbors.length >= minPts) {
          neighbors.push(...newNeighbors.filter((x) => !neighbors.includes(x)));
        }
      } else if (labels.get(points[ni].id) === -1) {
        labels.set(points[ni].id, cId);
      }
      i++;
    }
  }

  for (let i = 0; i < n; i++) {
    if (labels.has(points[i].id)) continue;
    const neighbors = regionQuery(i);
    if (neighbors.length < minPts) {
      labels.set(points[i].id, -1);
    } else {
      expandCluster(i, neighbors, clusterId);
      clusterId++;
    }
  }

  return labels;
}

router.post("/faces/index", requireAdmin, async (req: Request, res: Response) => {
  const { imageSrc, faceIndex, boundingBox, descriptor } = req.body as {
    imageSrc: string;
    faceIndex: number;
    boundingBox: object;
    descriptor: number[];
  };

  if (!imageSrc || faceIndex === undefined || !boundingBox || !descriptor) {
    res.status(400).json({ message: "Missing required fields" });
    return;
  }

  const existing = await db
    .select()
    .from(faces)
    .where(eq(faces.imageSrc, imageSrc));

  const existingFace = existing.find((f) => f.faceIndex === faceIndex);
  if (existingFace) {
    const updated = await db
      .update(faces)
      .set({ boundingBox, descriptor, clusterId: null, personId: null })
      .where(eq(faces.id, existingFace.id))
      .returning();
    res.json(updated[0]);
    return;
  }

  const inserted = await db
    .insert(faces)
    .values({ imageSrc, faceIndex, boundingBox, descriptor })
    .returning();
  res.json(inserted[0]);
});

router.post("/faces/cluster", requireAdmin, async (_req: Request, res: Response) => {
  const allFaces = await db.select().from(faces);
  if (allFaces.length === 0) {
    res.json({ clusters: 0, noise: 0 });
    return;
  }

  const taggedFaces = allFaces.filter((f) => f.personId !== null);
  const unassignedFaces = allFaces.filter((f) => f.personId === null);

  if (unassignedFaces.length === 0) {
    res.json({ clusters: 0, noise: 0, total: 0, message: "All faces are already tagged" });
    return;
  }

  const maxExistingCluster = taggedFaces.reduce((max, f) => {
    return f.clusterId !== null && f.clusterId > max ? f.clusterId : max;
  }, -1);

  const points = unassignedFaces.map((f) => ({
    id: f.id,
    descriptor: f.descriptor as number[],
  }));

  const rawLabels = runDbscan(points, 0.4, 2);
  const offset = maxExistingCluster + 1;

  for (const [faceId, clusterId] of rawLabels.entries()) {
    const finalClusterId = clusterId === -1 ? null : clusterId + offset;
    await db
      .update(faces)
      .set({ clusterId: finalClusterId })
      .where(eq(faces.id, faceId));
  }

  const clusterCount = new Set([...rawLabels.values()].filter((v) => v !== -1)).size;
  const noiseCount = [...rawLabels.values()].filter((v) => v === -1).length;
  res.json({ clusters: clusterCount, noise: noiseCount, total: unassignedFaces.length });
});

router.get("/faces/clusters", requireAdmin, async (_req: Request, res: Response) => {
  const allFaces = await db.select().from(faces);
  const allPersons = await db.select().from(persons);

  const clustersMap = new Map<number, typeof allFaces>();
  for (const face of allFaces) {
    if (face.clusterId === null) continue;
    const existing = clustersMap.get(face.clusterId) ?? [];
    existing.push(face);
    clustersMap.set(face.clusterId, existing);
  }

  const result = Array.from(clustersMap.entries()).map(([clusterId, clusterFaces]) => {
    const personId = clusterFaces.find((f) => f.personId)?.personId;
    const person = personId ? allPersons.find((p) => p.id === personId) : null;
    return {
      clusterId,
      personId: personId ?? null,
      personName: person?.name ?? null,
      faces: clusterFaces.map((f) => ({
        id: f.id,
        imageSrc: f.imageSrc,
        faceIndex: f.faceIndex,
        boundingBox: f.boundingBox,
      })),
    };
  });

  res.json(result);
});

router.post("/faces/tag", requireAdmin, async (req: Request, res: Response) => {
  const { clusterId, personName } = req.body as { clusterId: number; personName: string };
  if (clusterId === undefined || !personName?.trim()) {
    res.status(400).json({ message: "clusterId and personName required" });
    return;
  }

  let person = (await db.select().from(persons).where(eq(persons.name, personName.trim())))[0];
  if (!person) {
    const inserted = await db.insert(persons).values({ name: personName.trim() }).returning();
    person = inserted[0];
  }

  await db.update(faces).set({ personId: person.id }).where(eq(faces.clusterId, clusterId));
  res.json({ personId: person.id, personName: person.name });
});

// Public: /persons is intentionally unprotected — the public website uses it to display tagged persons.
router.get("/persons", async (_req: Request, res: Response) => {
  const allPersons = await db.select().from(persons);
  const facesCounts = await db
    .select({ personId: faces.personId, count: sql<number>`count(*)` })
    .from(faces)
    .groupBy(faces.personId);

  const result = allPersons.map((p) => ({
    ...p,
    faceCount: Number(facesCounts.find((f) => f.personId === p.id)?.count ?? 0),
  }));
  res.json(result);
});

router.post("/faces/search", requireAdmin, async (req: Request, res: Response) => {
  const { descriptor } = req.body as { descriptor: number[] };
  if (!descriptor || !Array.isArray(descriptor)) {
    res.status(400).json({ message: "descriptor required" });
    return;
  }

  const taggedFaces = await db
    .select()
    .from(faces)
    .where(sql`${faces.personId} IS NOT NULL`);

  const results = taggedFaces
    .map((f) => ({
      faceId: f.id,
      imageSrc: f.imageSrc,
      personId: f.personId,
      distance: cosineDistance(descriptor, f.descriptor as number[]),
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 10);

  res.json(results);
});

router.post("/faces/reject-pair", requireAdmin, async (req: Request, res: Response) => {
  const { faceIdA, faceIdB } = req.body as { faceIdA: number; faceIdB: number };
  if (!faceIdA || !faceIdB) {
    res.status(400).json({ message: "faceIdA and faceIdB required" });
    return;
  }
  const minId = Math.min(faceIdA, faceIdB);
  const maxId = Math.max(faceIdA, faceIdB);
  const existing = await db
    .select()
    .from(rejectedPairs)
    .where(and(eq(rejectedPairs.faceIdA, minId), eq(rejectedPairs.faceIdB, maxId)));
  if (existing.length === 0) {
    await db.insert(rejectedPairs).values({ faceIdA: minId, faceIdB: maxId });
  }
  res.json({ success: true });
});

router.get("/faces/uncertain-pairs", requireAdmin, async (_req: Request, res: Response) => {
  const UNCERTAIN_LOW = 0.4;
  const UNCERTAIN_HIGH = 0.5;

  const allFaces = await db.select().from(faces);
  const allPersons = await db.select().from(persons);
  const allRejected = await db.select().from(rejectedPairs);

  const rejectedSet = new Set(allRejected.map((r) => `${r.faceIdA}-${r.faceIdB}`));

  const pairs: Array<{
    faceA: { id: number; imageSrc: string; faceIndex: number; boundingBox: unknown; clusterId: number | null };
    faceB: { id: number; imageSrc: string; faceIndex: number; boundingBox: unknown; clusterId: number | null };
    distance: number;
  }> = [];

  for (let i = 0; i < allFaces.length; i++) {
    for (let j = i + 1; j < allFaces.length; j++) {
      const a = allFaces[i];
      const b = allFaces[j];
      if (a.clusterId === b.clusterId && a.clusterId !== null) continue;
      const minId = Math.min(a.id, b.id);
      const maxId = Math.max(a.id, b.id);
      if (rejectedSet.has(`${minId}-${maxId}`)) continue;
      const dist = cosineDistance(a.descriptor as number[], b.descriptor as number[]);
      if (dist >= UNCERTAIN_LOW && dist <= UNCERTAIN_HIGH) {
        pairs.push({
          faceA: { id: a.id, imageSrc: a.imageSrc, faceIndex: a.faceIndex, boundingBox: a.boundingBox, clusterId: a.clusterId },
          faceB: { id: b.id, imageSrc: b.imageSrc, faceIndex: b.faceIndex, boundingBox: b.boundingBox, clusterId: b.clusterId },
          distance: Math.round(dist * 1000) / 1000,
        });
      }
    }
  }

  pairs.sort((a, b) => a.distance - b.distance);
  const limited = pairs.slice(0, 30);

  const result = limited.map((pair) => {
    const personA = pair.faceA.clusterId !== null
      ? allPersons.find((p) => allFaces.find((f) => f.clusterId === pair.faceA.clusterId && f.personId === p.id))
      : null;
    const personB = pair.faceB.clusterId !== null
      ? allPersons.find((p) => allFaces.find((f) => f.clusterId === pair.faceB.clusterId && f.personId === p.id))
      : null;
    return { ...pair, personNameA: personA?.name ?? null, personNameB: personB?.name ?? null };
  });

  res.json(result);
});

router.post("/faces/merge-clusters", requireAdmin, async (req: Request, res: Response) => {
  const { clusterIdA, clusterIdB } = req.body as { clusterIdA: number; clusterIdB: number };
  if (clusterIdA === undefined || clusterIdB === undefined) {
    res.status(400).json({ message: "clusterIdA and clusterIdB required" });
    return;
  }
  await db.update(faces).set({ clusterId: clusterIdA }).where(eq(faces.clusterId, clusterIdB));
  res.json({ success: true, mergedInto: clusterIdA });
});

router.get("/faces/stats", requireAdmin, async (_req: Request, res: Response) => {
  const totalFaces = await db.select({ count: sql<number>`count(*)` }).from(faces);
  const totalPersons = await db.select({ count: sql<number>`count(*)` }).from(persons);
  const clusteredFaces = await db
    .select({ count: sql<number>`count(*)` })
    .from(faces)
    .where(sql`${faces.clusterId} IS NOT NULL`);
  const unnamedClusters = await db
    .select({ count: sql<number>`count(distinct ${faces.clusterId})` })
    .from(faces)
    .where(sql`${faces.clusterId} IS NOT NULL AND ${faces.personId} IS NULL`);

  res.json({
    totalFaces: Number(totalFaces[0].count),
    totalPersons: Number(totalPersons[0].count),
    clusteredFaces: Number(clusteredFaces[0].count),
    pendingClusters: Number(unnamedClusters[0].count),
  });
});

// Public: /content-items GET is intentionally unprotected — the public website reads content items to display events/announcements.
router.get("/content-items", async (req: Request, res: Response) => {
  const type = req.query.type as string | undefined;
  const all = await db.select().from(contentItems);
  const filtered = type ? all.filter((c) => c.type === type) : all;
  res.json(filtered.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)));
});

router.post("/content-items", requireAdmin, async (req: Request, res: Response) => {
  const { type, title, body, status, date } = req.body as {
    type: string; title: string; body?: string; status?: string; date?: string;
  };
  if (!type || !title) {
    res.status(400).json({ message: "type and title required" });
    return;
  }
  const inserted = await db
    .insert(contentItems)
    .values({ type, title, body: body ?? "", status: status ?? "draft", date: date ?? "" })
    .returning();
  res.json(inserted[0]);
});

router.patch("/content-items/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id), 10);
  const { title, body, status, date } = req.body as {
    title?: string; body?: string; status?: string; date?: string;
  };
  const updated = await db
    .update(contentItems)
    .set({ ...(title !== undefined && { title }), ...(body !== undefined && { body }), ...(status !== undefined && { status }), ...(date !== undefined && { date }) })
    .where(eq(contentItems.id, id))
    .returning();
  if (!updated[0]) { res.status(404).json({ message: "Not found" }); return; }
  res.json(updated[0]);
});

router.delete("/content-items/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id), 10);
  await db.delete(contentItems).where(eq(contentItems.id, id));
  res.json({ success: true });
});

router.get("/dashboard/stats", requireAdmin, async (_req: Request, res: Response) => {
  const [galleryCount] = await db.select({ count: sql<number>`count(*)` }).from(galleryImages);
  const [faceCount] = await db.select({ count: sql<number>`count(*)` }).from(faces);
  const [personCount] = await db.select({ count: sql<number>`count(*)` }).from(persons);
  const [pendingCount] = await db
    .select({ count: sql<number>`count(distinct ${faces.clusterId})` })
    .from(faces)
    .where(sql`${faces.clusterId} IS NOT NULL AND ${faces.personId} IS NULL`);

  res.json({
    galleryImages: Number(galleryCount.count),
    facesIndexed: Number(faceCount.count),
    personsTagged: Number(personCount.count),
    pendingClusters: Number(pendingCount.count),
  });
});

export default router;
