/**
 * dds diagrams on the docs (Phase 8 step D8.4b). The SVGs are copied from Datasance/dds at the
 * commit in scripts/dds/dds-sync.json (static/dds/diagrams/), light and dark, never edited here.
 *
 * Technical diagrams T1-T9 were traced from the component repositories (dds diagrams/README.md);
 * T2a, T3 and T7 show PoT 3.9.7 and Edgelet 1.2. T9a and T9b show the Edgelet Kube release candidate.
 * When dds changes a diagram, bump the dds commit and check the alt text here still matches.
 *
 * minWidth: the narrowest the drawing is shown before its figure scrolls sideways. 820 px fits the
 * docs column from a 1280 px window up, so desktops never scroll; phones scroll sideways. Readers
 * who need the labels larger use "Open full size", which shows the SVG at its own size.
 */
export type DdsDiagramId =
  | 't1-platform-overview'
  | 't2a-kubernetes-control-plane'
  | 't2b-remote-control-plane'
  | 't3-inside-edgelet'
  | 't4-inside-controller'
  | 't5a-service-interconnection'
  | 't5b-messaging-fabric'
  | 't6-edge-ai-flow'
  | 't7-security-model'
  | 't8-reference-deployment'
  | 't9a-inside-edgelet-kube'
  | 't9b-edgelet-and-edgelet-kube'
  | 'n5-flat-web';

export type DdsDiagram = {
  /** dds ID shown in the caption. */
  code: string;
  title: string;
  width: number;
  height: number;
  minWidth: number;
  alt: string;
};

export const DDS_DIAGRAMS: Record<DdsDiagramId, DdsDiagram> = {
  't1-platform-overview': {
    code: 'T1',
    title: 'PoT platform overview',
    width: 1370,
    height: 520,
    minWidth: 820,
    alt: 'PoT platform overview. The EdgeOps Console and potctl call the Controller over HTTPS with a JWT. The Controller signs users in through an OIDC identity provider and stores its state in a SQLite, MySQL or PostgreSQL database. The control plane also runs the interior Router and the NATS server. On each Edgelet node, Edgelet polls the Controller over HTTPS, the edge Router connects to the interior Router over AMQPS with mutual TLS on port 45671, and the NATS leaf connects to the NATS server over mutual TLS on port 7422. Workloads on the node reach services through the local Router and publish and subscribe through the NATS leaf.',
  },
  't2a-kubernetes-control-plane': {
    code: 'T2a',
    title: 'PoT control plane on Kubernetes',
    width: 1370,
    height: 630,
    minWidth: 820,
    alt: 'PoT control plane on Kubernetes. Helm or kubectl applies a ControlPlane resource. The operator watches it, writes the Secrets, deploys the Controller, Router and NATS, and registers them with the Controller. The Controller uses a database. Edge nodes outside the cluster connect in: to the Controller over HTTPS on port 51121, to the Router over AMQPS with mutual TLS on port 45671, and to NATS over mutual TLS on port 7422. NATS clients use port 4222 with TLS.',
  },
  't2b-remote-control-plane': {
    code: 'T2b',
    title: 'PoT control plane on VMs or bare metal',
    width: 1588,
    height: 660,
    minWidth: 820,
    alt: 'PoT control plane on VMs or bare metal. potctl installs Edgelet on each controller host over SSH, and calls the Controller API through a load balancer. On the first host, Edgelet runs and registers the Controller, the interior Router and the NATS server. Optional extra hosts run the same parts: their Router connects to the first Router on inter-router port 55671, and their NATS server joins the first one as a cluster. All Controllers share one external database. The load balancer forwards to every Controller. Edge nodes reach the Controller API through the load balancer over HTTPS on port 51121, and connect straight to the first host: the Router over AMQPS with mutual TLS on port 45671, and NATS over mutual TLS on port 7422.',
  },
  't3-inside-edgelet': {
    code: 'T3',
    title: 'Inside Edgelet',
    width: 1910,
    height: 966,
    minWidth: 820,
    alt: 'Inside Edgelet, one binary that is also the container engine. A sync module polls the Controller over HTTPS, keeps the desired state in a SQLite store and hands it to the Process Manager, which pulls images from registries and has the container engine start the workloads. The other modules are the Status Reporter, Supervisor, model and knowledge catalog (which pulls from model sources), Resource Consumption, Volume Mount, Network Manager, DNS Resolver, Pruning, GPS, the SSH proxy, service-account auth, container security with a seccomp filter by default, and Edge Guard, which deprovisions the node when its hardware changes. The edgelet CLI reaches the Edgelet API over a Unix socket, and workloads call it with a service-account token.',
  },
  't4-inside-controller': {
    code: 'T4',
    title: 'Inside the Controller',
    width: 2230,
    height: 1096,
    minWidth: 820,
    alt: 'Inside the Controller. potctl and the EdgeOps Console call the operator API over HTTPS with a JWT from the identity provider, and RBAC and audit check every call. Edgelet nodes call the node API on port 51121 to poll for changes and post status. Inside are applications, microservices, registries, AI models and knowledge, config and changes, nodes and provisioning, status and heartbeats, platform reconcile, certificates, NATS auth, secrets and config maps, and Services, on a data layer that uses the database over SQL. Secrets can be kept in an external secret store. Exec and log sessions are relayed to other Controller replicas over the Router or NATS.',
  },
  't5a-service-interconnection': {
    code: 'T5a',
    title: 'Service interconnection: a published Service across sites',
    width: 1654,
    height: 350,
    minWidth: 820,
    alt: 'A published Service across two sites. A client workload on site B connects to its edge Router on the bridge port. The edge Routers on both sites connect to the hub Router on the control plane over AMQPS with mutual TLS on port 45671. On site A, the edge Router connects to the backend on port 8080. A client outside PoT can reach the Service through the hub Router.',
  },
  't5b-messaging-fabric': {
    code: 'T5b',
    title: 'Messaging fabric: NATS hub and leaves',
    width: 1644,
    height: 530,
    minWidth: 820,
    alt: 'The NATS messaging fabric. On each site, a workload connects to the NATS leaf on its node with its user JWT on port 4222, and an MQTT device can connect over TLS on port 8883. Each leaf connects to the NATS hub on the control plane over mutual TLS on port 7422, once per account. An optional extra NATS server joins the hub as a cluster over mutual TLS on port 6222. The Controller gives the hub its configuration and the account JWTs.',
  },
  't6-edge-ai-flow': {
    code: 'T6',
    title: 'Edge AI: from catalog to inference',
    width: 1680,
    height: 530,
    minWidth: 820,
    alt: 'Edge AI from catalog to inference. On an edge node, Edgelet syncs the AI Model and Knowledge Catalogs, pulls the files from model sources and binds them read-only into the ONNX inference server. An app on the same node calls the server over REST or gRPC with its Edgelet service-account token. The server subscribes to inference.v2 subjects on the NATS leaf, so an app on another site sends its requests over NATS. The inference dashboard reads metrics over NATS.',
  },
  't7-security-model': {
    code: 'T7',
    title: 'Security model: identities and who trusts whom',
    width: 1472,
    height: 1206,
    minWidth: 820,
    alt: 'The PoT security model. Operators sign in with the identity provider and call the operator API with an OIDC JWT over HTTPS, and RBAC checks every route. Edgelet calls the node API on port 51121 with a JWT signed by its own key, and Edge Guard deprovisions the node when its hardware drifts. The Router CAs issue certificates to the Routers, which link over mutual TLS on ports 45671 and 55671. The NATS CAs issue certificates to the NATS leaves and servers, which link over mutual TLS on port 7422. A NATS operator signs accounts, each account signs its users, and each workload gets a read-only creds file and connects to NATS with its user JWT on port 4222, over TLS on the hub and on system nodes. The workload also gets the NATS CA certificate, read-only.',
  },
  't8-reference-deployment': {
    code: 'T8',
    title: 'Reference deployment: sites, region and HQ',
    width: 1682,
    height: 480,
    minWidth: 820,
    alt: 'A reference deployment. Two sites run workloads on Edgelet nodes. Each site node connects over mutual TLS to a regional Edgelet node, which links to the hub Router and NATS at HQ or in a cloud with inter-router and cluster links. HQ also runs the Controller with its database, and HQ applications reach the hub over NATS and Services.',
  },
  't9a-inside-edgelet-kube': {
    code: 'T9a',
    title: 'Inside Edgelet Kube',
    width: 2010,
    height: 880,
    minWidth: 820,
    alt: 'Inside Edgelet Kube, in development. One binary on one host holds a server process and a container engine. kubectl and Helm call the Kubernetes API over HTTPS on port 6443. The controller manager, the controllers of Edgelet Kube, the kubelet and the network rules watch the API. The API keeps the cluster data through kine in a SQLite database. The network rules, kube-proxy and NetworkPolicy, write iptables and ipset rules. The kubelet has containerd create and start containers. containerd pulls images from registries, calls the network plugins and starts crun, which runs your pods and the add-on pods. A seccomp filter is on by default. Clients reach your pods through Ingress on ports 80 and 443. Volumes are on the disk of the host.',
  },
  't9b-edgelet-and-edgelet-kube': {
    code: 'T9b',
    title: 'Edgelet and Edgelet Kube side by side',
    width: 1480,
    height: 560,
    minWidth: 820,
    alt: 'Edgelet and Edgelet Kube side by side. Edgelet is a node that PoT manages: it connects out to the Controller over HTTPS, and its container engine runs microservices and the Router and NATS, which connect to other nodes over mutual TLS. Edgelet Kube, in development, is Kubernetes on one server: kubectl and Helm call its API over HTTPS on port 6443, and its container engine runs your pods and the add-on pods. Both are one binary with containerd and crun embedded.',
  },
  'n5-flat-web': {
    code: 'N5',
    title: 'From catalog to inference',
    width: 1760,
    height: 724,
    minWidth: 820,
    alt: 'From catalog to inference, in three steps. One, manage models centrally: the control plane holds the AI Model Catalog and the AI Knowledge Catalog, and the files come from OCI registries and model hubs. Two, run inference at the edge: the ONNX inference server runs on Edgelet at the device edge, the far edge and the on-premise edge, on CPU, GPU or NPU. Three, connect applications securely, through the API or the messaging fabric.',
  },
};

/**
 * Diagrams on generated reference pages (docs/reference/, imported from the component repos),
 * keyed by page slug. src/remark/remarkDdsDiagrams.ts puts the figure before the page's first
 * second-level heading, so the component repos keep plain CommonMark.
 */
export const REFERENCE_PAGE_DIAGRAMS: Record<string, DdsDiagramId> = {
  '/reference/edgelet': 't3-inside-edgelet',
  '/reference/edgelet-kube/architecture': 't9a-inside-edgelet-kube',
  '/reference/controller': 't4-inside-controller',
  '/reference/ai-inference-onnx/user-guide/concepts': 't6-edge-ai-flow',
  '/reference/ai-inference-onnx/user-guide/edgelet-bind': 't6-edge-ai-flow',
};
