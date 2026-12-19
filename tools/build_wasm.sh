#!/bin/sh
# Build the browser simulator from the same Rust counting code as the CLI.
# Needs: rustup target add wasm32-unknown-unknown
# Path remapping keeps local folder and user names out of the published file.
set -eu
cd "$(dirname "$0")/.."
RUSTFLAGS="--remap-path-prefix=$HOME=/home \
--remap-path-prefix=${CARGO_HOME:-$HOME/.cargo}=/cargo \
--remap-path-prefix=${RUSTUP_HOME:-$HOME/.rustup}=/rustup \
--remap-path-prefix=$PWD=/src" \
  cargo build --locked --profile wasm --target wasm32-unknown-unknown -p election-search-wasm
cp target/wasm32-unknown-unknown/wasm/election_search_wasm.wasm "${1:-docs/simulator.wasm}"
