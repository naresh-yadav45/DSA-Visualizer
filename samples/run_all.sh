#!/usr/bin/env bash
# Compiles / runs every sample with its built-in tests. Needs g++, JDK 11+ and python3.
set -u; cd "$(dirname "$0")"; fail=0
for f in cpp/*.cpp; do g++ -std=c++17 -O1 -o /tmp/dsa_t "$f" 2>/tmp/dsa_err && [ "$(/tmp/dsa_t)" = "OK" ] && echo "PASS $f" || { echo "FAIL $f"; head -5 /tmp/dsa_err; fail=1; }; done
for f in java/*.java; do [ "$(java "$f" 2>&1 | grep -v JAVA_TOOL | tail -1)" = "OK" ] && echo "PASS $f" || { echo "FAIL $f"; fail=1; }; done
for f in python/*.py; do [ "$(python3 "$f")" = "OK" ] && echo "PASS $f" || { echo "FAIL $f"; fail=1; }; done
exit $fail
