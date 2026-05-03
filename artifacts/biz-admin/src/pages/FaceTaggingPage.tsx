import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Scan, Tag, RefreshCw, CheckCircle, AlertCircle, Loader2, GitMerge, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

const BASE = import.meta.env.BASE_URL;

type BoundingBox = { x: number; y: number; width: number; height: number };
type ClusterFace = { id: number; imageSrc: string; faceIndex: number; boundingBox: BoundingBox };
type Cluster = { clusterId: number; personId: number | null; personName: string | null; faces: ClusterFace[] };
type GalleryImage = { id: string; filename: string; objectPath: string | null };
type UncertainPair = {
  faceA: { id: number; imageSrc: string; faceIndex: number; boundingBox: BoundingBox; clusterId: number | null };
  faceB: { id: number; imageSrc: string; faceIndex: number; boundingBox: BoundingBox; clusterId: number | null };
  distance: number;
  personNameA: string | null;
  personNameB: string | null;
};

async function apiRequest(method: string, url: string, data?: unknown): Promise<Response> {
  const res = await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res;
}

function FaceThumbnail({
  imageSrc,
  boundingBox,
  size = 80,
}: {
  imageSrc: string;
  boundingBox: BoundingBox;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const pad = 24;
      const sx = Math.max(0, boundingBox.x - pad);
      const sy = Math.max(0, boundingBox.y - pad);
      const sw = Math.min(img.width - sx, boundingBox.width + pad * 2);
      const sh = Math.min(img.height - sy, boundingBox.height + pad * 2);
      canvas.width = size;
      canvas.height = size;
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, size, size);
    };
    img.src = imageSrc;
  }, [imageSrc, boundingBox, size]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      className="rounded-lg border border-white/10 bg-zinc-800 object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function ClusterCard({
  cluster,
  onTag,
}: {
  cluster: Cluster;
  onTag: (clusterId: number, name: string) => Promise<void>;
}) {
  const [name, setName] = useState(cluster.personName ?? "");
  const [tagging, setTagging] = useState(false);
  const tagged = !!cluster.personName;

  async function handleTag() {
    if (!name.trim()) return;
    setTagging(true);
    try {
      await onTag(cluster.clusterId, name.trim());
    } finally {
      setTagging(false);
    }
  }

  return (
    <div
      className={`bg-zinc-900 border rounded-2xl p-4 flex flex-col gap-3 ${
        tagged ? "border-green-500/30" : "border-white/10"
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-zinc-500 text-xs font-mono">Cluster #{cluster.clusterId}</span>
          {tagged && (
            <span className="flex items-center gap-1 text-green-400 text-xs">
              <CheckCircle className="w-3 h-3" /> Tagged
            </span>
          )}
        </div>
        <span className="text-zinc-600 text-xs">
          {cluster.faces.length} face{cluster.faces.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {cluster.faces.slice(0, 8).map((face) => (
          <FaceThumbnail
            key={face.id}
            imageSrc={face.imageSrc}
            boundingBox={face.boundingBox as BoundingBox}
            size={40}
          />
        ))}
        {cluster.faces.length > 8 && (
          <div className="w-10 h-10 rounded-lg bg-zinc-800 border border-white/10 flex items-center justify-center text-zinc-500 text-xs">
            +{cluster.faces.length - 8}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Person's name…"
          className="bg-zinc-800 border-white/10 text-white text-sm h-8 flex-1"
          onKeyDown={(e) => { if (e.key === "Enter") handleTag(); }}
        />
        <Button
          size="sm"
          disabled={tagging || !name.trim()}
          onClick={handleTag}
          className="bg-white text-black hover:bg-zinc-200 h-8 gap-1 text-xs"
        >
          {tagging ? <Loader2 className="w-3 h-3 animate-spin" /> : <Tag className="w-3 h-3" />}
          Tag
        </Button>
      </div>
    </div>
  );
}

function UncertainPairCard({
  pair,
  onMerge,
  onDecline,
}: {
  pair: UncertainPair;
  onMerge: () => Promise<void>;
  onDecline: () => void;
}) {
  const [acting, setActing] = useState<"merge" | "decline" | null>(null);

  const similarityPct = Math.round((1 - pair.distance) * 100);

  return (
    <div className="bg-zinc-900 border border-yellow-500/20 rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-yellow-400 text-xs font-medium">
          {similarityPct}% similar · distance {pair.distance}
        </span>
        <div className="flex gap-2">
          <Button
            size="sm"
            disabled={!!acting}
            onClick={async () => {
              setActing("merge");
              try { await onMerge(); } finally { setActing(null); }
            }}
            className="h-7 gap-1 text-xs bg-green-600 hover:bg-green-500 text-white"
          >
            {acting === "merge" ? <Loader2 className="w-3 h-3 animate-spin" /> : <GitMerge className="w-3 h-3" />}
            Same person
          </Button>
          <Button
            size="sm"
            variant="ghost"
            disabled={!!acting}
            onClick={() => { setActing("decline"); onDecline(); }}
            className="h-7 gap-1 text-xs text-zinc-400 hover:text-white"
          >
            <X className="w-3 h-3" />
            Different
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-center gap-1.5 flex-1">
          <FaceThumbnail imageSrc={pair.faceA.imageSrc} boundingBox={pair.faceA.boundingBox} size={72} />
          <span className="text-xs text-zinc-400 text-center truncate w-full text-center">
            {pair.personNameA ?? (pair.faceA.clusterId !== null ? `Cluster #${pair.faceA.clusterId}` : "Unclustered")}
          </span>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="w-8 h-px bg-yellow-500/40" />
          <span className="text-yellow-500/60 text-xs">?</span>
          <div className="w-8 h-px bg-yellow-500/40" />
        </div>

        <div className="flex flex-col items-center gap-1.5 flex-1">
          <FaceThumbnail imageSrc={pair.faceB.imageSrc} boundingBox={pair.faceB.boundingBox} size={72} />
          <span className="text-xs text-zinc-400 text-center truncate w-full text-center">
            {pair.personNameB ?? (pair.faceB.clusterId !== null ? `Cluster #${pair.faceB.clusterId}` : "Unclustered")}
          </span>
        </div>
      </div>
    </div>
  );
}

export function FaceTaggingPage() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const [processing, setProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState("");
  const [processedCount, setProcessedCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [clustering, setClustering] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [modelsLoading, setModelsLoading] = useState(false);
  const [dismissedPairs, setDismissedPairs] = useState<Set<string>>(new Set());
  const [activeTab, setActiveTab] = useState<"clusters" | "uncertain">("clusters");

  const { data: clusters = [], refetch: refetchClusters, isLoading: clustersLoading } = useQuery<Cluster[]>({
    queryKey: ["/api/faces/clusters"],
    queryFn: async () => {
      const r = await fetch("/api/faces/clusters", { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status}: ${await r.text()}`);
      return r.json();
    },
  });

  const { data: uncertainPairs = [], refetch: refetchPairs, isLoading: pairsLoading } = useQuery<UncertainPair[]>({
    queryKey: ["/api/faces/uncertain-pairs"],
    queryFn: async () => {
      const r = await fetch("/api/faces/uncertain-pairs", { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status}: ${await r.text()}`);
      return r.json();
    },
    enabled: activeTab === "uncertain",
  });

  const { data: images = [] } = useQuery<GalleryImage[]>({
    queryKey: ["/api/admin/gallery"],
    queryFn: async () => {
      const r = await fetch("/api/admin/gallery", { credentials: "include" });
      if (!r.ok) throw new Error(`${r.status}: ${await r.text()}`);
      return r.json();
    },
  });

  const tagMutation = useMutation({
    mutationFn: ({ clusterId, personName }: { clusterId: number; personName: string }) =>
      apiRequest("POST", "/api/faces/tag", { clusterId, personName }).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/faces/clusters"] });
      qc.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Tagged!", description: "Person assigned to cluster." });
    },
    onError: () => toast({ title: "Error", description: "Failed to tag cluster.", variant: "destructive" }),
  });

  const mergeMutation = useMutation({
    mutationFn: ({ clusterIdA, clusterIdB }: { clusterIdA: number; clusterIdB: number }) =>
      apiRequest("POST", "/api/faces/merge-clusters", { clusterIdA, clusterIdB }).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/faces/clusters"] });
      qc.invalidateQueries({ queryKey: ["/api/faces/uncertain-pairs"] });
      qc.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Merged", description: "Clusters merged into one person." });
    },
    onError: () => toast({ title: "Error", description: "Failed to merge clusters.", variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ faceIdA, faceIdB }: { faceIdA: number; faceIdB: number }) =>
      apiRequest("POST", "/api/faces/reject-pair", { faceIdA, faceIdB }).then((r) => r.json()),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["/api/faces/uncertain-pairs"] });
    },
  });

  function pairKey(pair: UncertainPair) {
    const minId = Math.min(pair.faceA.id, pair.faceB.id);
    const maxId = Math.max(pair.faceA.id, pair.faceB.id);
    return `${minId}-${maxId}`;
  }

  const visiblePairs = uncertainPairs.filter((p) => !dismissedPairs.has(pairKey(p)));

  async function loadModels() {
    setModelsLoading(true);
    setProcessingStatus("Loading face-api.js models…");
    try {
      const faceapi = await import("face-api.js");
      const modelPath = `${BASE}models`;
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
        faceapi.nets.faceLandmark68TinyNet.loadFromUri(modelPath),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelPath),
      ]);
      setModelsLoaded(true);
      setProcessingStatus("Models loaded successfully");
      toast({ title: "Models loaded", description: "Face detection ready." });
    } catch (err) {
      toast({ title: "Model load failed", description: String(err), variant: "destructive" });
      setProcessingStatus("Failed to load models");
    } finally {
      setModelsLoading(false);
    }
  }

  async function processImages() {
    if (!modelsLoaded) {
      toast({ title: "Load models first", description: "Click 'Load Models' before processing.", variant: "destructive" });
      return;
    }

    if (images.length === 0) {
      toast({ title: "No images to process", description: "Upload images in Gallery Manager first, then return here to process them.", variant: "destructive" });
      return;
    }

    const imagesToProcess = images.map((img) => ({
      src: img.objectPath ? `/api/storage${img.objectPath}` : `/api/uploads/${img.filename}`,
      key: img.objectPath ?? img.filename,
    }));

    setProcessing(true);
    setProcessedCount(0);
    setTotalCount(imagesToProcess.length);

    const faceapi = await import("face-api.js");
    let totalFaces = 0;

    for (let i = 0; i < imagesToProcess.length; i++) {
      const { src, key } = imagesToProcess[i];
      setProcessingStatus(`Processing image ${i + 1}/${imagesToProcess.length}: ${key}`);

      try {
        const img = await loadImageElement(src);
        const detections = await faceapi
          .detectAllFaces(img, new faceapi.TinyFaceDetectorOptions({ scoreThreshold: 0.4 }))
          .withFaceLandmarks(true)
          .withFaceDescriptors();

        for (let fi = 0; fi < detections.length; fi++) {
          const det = detections[fi];
          const box = det.detection.box;
          await apiRequest("POST", "/api/faces/index", {
            imageSrc: src,
            faceIndex: fi,
            boundingBox: { x: box.x, y: box.y, width: box.width, height: box.height },
            descriptor: Array.from(det.descriptor),
          });
          totalFaces++;
        }
      } catch (err) {
        toast({
          title: `Failed to process image`,
          description: `Could not process "${key}": ${err instanceof Error ? err.message : String(err)}`,
          variant: "destructive",
        });
      }

      setProcessedCount(i + 1);
    }

    setProcessing(false);
    setProcessingStatus(`Done! Indexed ${totalFaces} face(s) from ${imagesToProcess.length} image(s).`);
    qc.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    toast({ title: "Processing complete", description: `Found ${totalFaces} faces.` });
  }

  async function clusterFaces() {
    setClustering(true);
    try {
      const result = (await apiRequest("POST", "/api/faces/cluster").then((r) => r.json())) as {
        clusters: number;
        noise: number;
      };
      await refetchClusters();
      qc.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      toast({ title: "Clustering complete", description: `Found ${result.clusters} clusters.` });
    } catch {
      toast({ title: "Error", description: "Clustering failed.", variant: "destructive" });
    } finally {
      setClustering(false);
    }
  }

  const namedClusters = clusters.filter((c) => c.personName);
  const unnamedClusters = clusters.filter((c) => !c.personName);
  const progress = clusters.length > 0 ? Math.round((namedClusters.length / clusters.length) * 100) : 0;

  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold">Face Tagging</h1>
        <p className="text-zinc-500 text-sm mt-1">Detect and tag faces in gallery images using AI</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Button
          onClick={loadModels}
          disabled={modelsLoaded || modelsLoading}
          variant="outline"
          className="border-white/10 text-white hover:bg-white/5 gap-2"
        >
          {modelsLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : modelsLoaded ? (
            <CheckCircle className="w-4 h-4 text-green-400" />
          ) : (
            <Scan className="w-4 h-4" />
          )}
          {modelsLoaded ? "Models Loaded" : modelsLoading ? "Loading…" : "Load Models"}
        </Button>

        <Button
          onClick={processImages}
          disabled={processing || !modelsLoaded}
          className="bg-white text-black hover:bg-zinc-200 gap-2"
        >
          {processing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Scan className="w-4 h-4" />}
          Process Images
        </Button>

        <Button
          onClick={clusterFaces}
          disabled={clustering}
          variant="outline"
          className="border-white/10 text-white hover:bg-white/5 gap-2"
        >
          {clustering ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Cluster Faces
        </Button>
      </div>

      {(processing || processingStatus) && (
        <div className="bg-zinc-900 border border-white/10 rounded-xl p-4 mb-6">
          <p className="text-zinc-300 text-sm mb-2">{processingStatus}</p>
          {processing && totalCount > 0 && (
            <Progress value={(processedCount / totalCount) * 100} className="h-1.5" />
          )}
        </div>
      )}

      {clusters.length > 0 && (
        <div className="bg-zinc-900 border border-white/10 rounded-xl p-4 mb-6 flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-sm mb-1">
              <span className="text-zinc-400">Tagging progress</span>
              <span className="text-white font-medium">
                {namedClusters.length}/{clusters.length} clusters named
              </span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        </div>
      )}

      <div className="flex gap-1 p-1 bg-zinc-900 rounded-xl mb-6 w-fit border border-white/10">
        <button
          onClick={() => setActiveTab("clusters")}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "clusters" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
          }`}
        >
          Clusters ({clusters.length})
        </button>
        <button
          onClick={() => { setActiveTab("uncertain"); refetchPairs(); }}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === "uncertain" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
          }`}
        >
          Uncertain Pairs
          {visiblePairs.length > 0 && (
            <span className="bg-yellow-500 text-black text-xs font-bold rounded-full w-4 h-4 flex items-center justify-center">
              {visiblePairs.length > 9 ? "9+" : visiblePairs.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === "clusters" ? (
        clustersLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
          </div>
        ) : clusters.length === 0 ? (
          <div className="text-center py-16 text-zinc-600">
            <Scan className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No face clusters yet.</p>
            <p className="text-xs mt-1">Load models → Process Images → Cluster Faces</p>
          </div>
        ) : (
          <>
            {unnamedClusters.length > 0 && (
              <div className="mb-8">
                <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-yellow-400" />
                  Untagged Clusters ({unnamedClusters.length})
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {unnamedClusters.map((cluster) => (
                    <ClusterCard
                      key={cluster.clusterId}
                      cluster={cluster}
                      onTag={async (cId, name) => {
                        await tagMutation.mutateAsync({ clusterId: cId, personName: name });
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {namedClusters.length > 0 && (
              <div>
                <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  Tagged Persons ({namedClusters.length})
                </h2>
                <div className="grid grid-cols-2 gap-4">
                  {namedClusters.map((cluster) => (
                    <ClusterCard
                      key={cluster.clusterId}
                      cluster={cluster}
                      onTag={async (cId, name) => {
                        await tagMutation.mutateAsync({ clusterId: cId, personName: name });
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )
      ) : (
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-white font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-400" />
                Uncertain Pairs
              </h2>
              <p className="text-zinc-500 text-xs mt-0.5">
                Faces that may or may not be the same person — review and decide
              </p>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => refetchPairs()}
              className="text-zinc-400 hover:text-white gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </Button>
          </div>

          {pairsLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-500" />
            </div>
          ) : visiblePairs.length === 0 ? (
            <div className="text-center py-16 text-zinc-600">
              <CheckCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No uncertain pairs found.</p>
              <p className="text-xs mt-1">Either no faces are indexed, or all borderline pairs have been reviewed.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {visiblePairs.map((pair) => (
                <UncertainPairCard
                  key={pairKey(pair)}
                  pair={pair}
                  onMerge={async () => {
                    if (pair.faceA.clusterId === null || pair.faceB.clusterId === null) {
                      toast({
                        title: "Cannot merge",
                        description: "One or both faces are not in a cluster. Run clustering first.",
                        variant: "destructive",
                      });
                      return;
                    }
                    await mergeMutation.mutateAsync({
                      clusterIdA: pair.faceA.clusterId,
                      clusterIdB: pair.faceB.clusterId,
                    });
                  }}
                  onDecline={async () => {
                    setDismissedPairs((prev) => new Set([...prev, pairKey(pair)]));
                    await rejectMutation.mutateAsync({ faceIdA: pair.faceA.id, faceIdB: pair.faceB.id });
                  }}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
