# docs.datasance.com. npm scripts build the site; this Makefile holds the SBOM targets.
# make sbom needs Go and node_modules (npm ci).

LICENSEGEN_VERSION ?= v1.0.0
LICENSEGEN         := go run github.com/Datasance/license-gen/cmd/license-gen@$(LICENSEGEN_VERSION)

.PHONY: sbom sbom-check

sbom:
	$(LICENSEGEN)

sbom-check:
	$(LICENSEGEN) -check
