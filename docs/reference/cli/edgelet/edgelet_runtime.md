---
title: edgelet runtime
---

## edgelet runtime

Embedded runtime data-plane operations

### Synopsis

Operations for the embedded containerd data plane.

Used by install.sh and by operators during maintenance.

### Options

```
  -h, --help   help for runtime
```

### Options inherited from parent commands

```
      --debug            Debug logging
      --no-color         Disable color and interactive UX
  -o, --output string    Output format: human, json, yaml (default "human")
      --quiet            Suppress interactive progress output
      --socket string    Edgelet API unix socket path
      --timeout string   Request timeout
      --verbose          Verbose logging
```

### SEE ALSO

* [edgelet](/reference/cli/edgelet/edgelet)	 - Local CLI for the Edgelet daemon
* [edgelet runtime drain](/reference/cli/edgelet/edgelet_runtime_drain)	 - Drain labeled microservice containers before data-plane stop
* [edgelet runtime reap-orphans](/reference/cli/edgelet/edgelet_runtime_reap-orphans)	 - Reap orphaned edgelet data-plane shims and containerd children


