#!/bin/sh
set -eu

REPO_ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd)
cd "$REPO_ROOT"
swift MarketingAssets/AppStore/DesignSources/RenderArtwork.swift
swift MarketingAssets/AppStore/DesignSources/RenderCommunityAndDuo.swift
python3 MarketingAssets/AppStore/Scripts/validate_exports.py
