# which files the check page must read from this commit, because the old preview it stands on lacks them
import subprocess, json, re, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
old = set(subprocess.run(["git", "ls-tree", "--name-only", "d877628"], cwd=root, capture_output=True, text=True).stdout.split("\n"))
now = [f for f in os.listdir(root) if re.match(r"^(p|app|lk|pl)-.*\.(js|css)$", f)]
json.dump(sorted(f for f in now if f not in old), open(os.path.join(root, "check/layer.json"), "w"))
