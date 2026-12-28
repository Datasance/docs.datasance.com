---
title: edgelet model
---

## edgelet model

Model operations

### Synopsis

Local model artifact operations.

Subcommands: pull, ls, inspect, prune, rm.

### Examples

```
edgelet model pull llama-2-7b-q2k
  edgelet model pull tiny-gpt2 --repo hf-internal-testing/tiny-random-gpt2 --registry 3 --files config.json
  edgelet model ls
  edgelet model inspect llama-2-7b-q2k
  edgelet model prune
  edgelet model prune dangling
  edgelet model rm llama-2-7b-q2k
```

### Options

```
  -h, --help   help for model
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
* [edgelet model inspect](/reference/cli/edgelet/edgelet_model_inspect)	 - Inspect a model
* [edgelet model ls](/reference/cli/edgelet/edgelet_model_ls)	 - List models
* [edgelet model prune](/reference/cli/edgelet/edgelet_model_prune)	 - Prune unreferenced models
* [edgelet model pull](/reference/cli/edgelet/edgelet_model_pull)	 - Pull a model
* [edgelet model rm](/reference/cli/edgelet/edgelet_model_rm)	 - Remove a model


