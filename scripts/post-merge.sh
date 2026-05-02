#!/bin/bash
set -e
pnpm install
pnpm run typecheck:libs
