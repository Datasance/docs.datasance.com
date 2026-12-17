import useBaseUrl from '@docusaurus/useBaseUrl';
import sbom from '@site/src/config/sbom-components.json';
import versions from '@site/src/config/versions.json';

type Component = (typeof sbom.components)[number];

const FILES: Array<{file: string; label: string}> = [
  {file: 'sbom.cdx.json', label: 'CycloneDX'},
  {file: 'sbom.spdx.json', label: 'SPDX'},
  {file: 'SBOM.md', label: 'Summary'},
  {file: 'LICENSE-3RD-PARTY.md', label: 'Licenses'},
];

function versionOf(c: Component): string {
  return (versions as Record<string, string>)[c.version];
}

function Row({c}: {c: Component}): React.JSX.Element {
  const base = useBaseUrl(`/sbom/${c.id}/`);
  const version = versionOf(c);
  const tag = c.tag.replace('{version}', version);
  return (
    <tr>
      <td>{c.name}</td>
      <td>
        <a href={`https://github.com/${c.repo}/releases/tag/${tag}`}>{version}</a>
      </td>
      <td>
        {FILES.map(({file, label}, i) => (
          <span key={file}>
            {i > 0 && ' · '}
            <a href={`${base}${file}`} download={`${c.id}-${version}-${file}`}>
              {label}
            </a>
          </span>
        ))}
      </td>
      <td>
        <a href={`https://github.com/${c.repo}/blob/${tag}/SBOM.md`}>{c.repo.split('/')[1]}</a>
      </td>
      <td>{c.note}</td>
    </tr>
  );
}

/** One row per component in src/config/sbom-components.json, at the version in versions.json. */
export default function SbomTable(): React.JSX.Element {
  return (
    <table>
      <thead>
        <tr>
          <th>Component</th>
          <th>Version</th>
          <th>Download</th>
          <th>On GitHub</th>
          <th>Covers</th>
        </tr>
      </thead>
      <tbody>
        {sbom.components.map((c) => (
          <Row key={c.id} c={c} />
        ))}
      </tbody>
    </table>
  );
}
