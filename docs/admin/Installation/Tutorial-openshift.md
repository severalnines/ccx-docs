# Installing CCX on OpenShift

This page describes how to install the CCX control plane on Red Hat OpenShift. All CCX pods and their dependencies run as non-root users, and you do not need to create any Security Context Constraints (SCCs) yourself.

OpenShift only hosts the control plane here. CCX deploys the databases as virtual machines on your cloud. This page uses **OpenStack** as the cloud provider. For other clouds, see [Cloud Providers](Cloud-Providers/Cloud-Providers.md).

:::important

OpenShift is supported from these chart versions:

| Chart | Minimum version |
|---|---|
| `ccx` | **1.59.0** |
| `ccxdeps` | **0.6.29** |

Earlier versions do not install correctly on OpenShift.

:::

## Before you begin

You need:

- **OpenShift 4.19 or later**, sized according to the [control plane requirements](Index.md#k8s-control-plane-requirements).
- **Cluster administrator access.** The dependencies chart installs operators, custom resource definitions (CRDs) and cluster roles.
- **`oc`, Helm 3 and `htpasswd`** on your workstation.
- **A default StorageClass** and about 70 GiB of storage. Production installations need more, mainly for metrics and logs.
- **Two DNS names**, for example `ccx.example.com` for CCX and `cc.example.com` for the ClusterControl admin portal.
- **A TLS certificate and key for each name.**
- **An OpenStack project** for the databases, with the resources listed below.
- **S3-compatible storage** for database backups: an HTTPS endpoint, an access key and a secret key. CCX creates one bucket per datastore, so the key must be allowed to create buckets.
- **A CCX license key** from Severalnines.

You manage the DNS records and TLS certificates yourself. The CCX charts do not need to create them.

The cluster must also be able to reach the OpenStack API and the database virtual machines. For restricted networks, see [Firewall and Air-Gapped Deployment](Firewall-and-Air-Gap.md).

### OpenStack resources

Create or look up the following in your OpenStack project. You need the values in step 5:

| Resource | Used for |
|---|---|
| Public network ID | Floating IP addresses, so that CCX can reach the virtual machines |
| Private network ID | Traffic between the virtual machines. The network needs a router to the public network |
| Project ID | The project where the databases are created |
| Image ID | Ubuntu 24.04 (recommended) or 22.04 cloud image |
| Flavor | At least 2 vCPU, 4 GB RAM and a 20 GB root disk |
| Volume type | Storage for the database data |
| Region and availability zone | Where the virtual machines are created |
| Security group `ccx-common` | Allows TCP ports 1-65535 from the addresses your OpenShift worker nodes use for outgoing traffic |

The project also needs enough quota for virtual machines, volumes and floating IPs. For screenshots and more detail on networks and the security group, see [Prepare the OpenStack Configuration](Tutorial-openstack.md#step-5--prepare-the-openstack-configuration).

### Check your cluster

Check your access, the default StorageClass and that the Gateway API is available:

```bash
oc auth can-i create clusterrolebindings
oc get storageclass
oc get crd gateways.gateway.networking.k8s.io
```

The first command must answer `yes`, one StorageClass must be marked `(default)`, and the last command must find the CRD.

## Step 1: Create the project and get the charts

```bash
oc new-project ccx

helm repo add s9s https://severalnines.github.io/helm-charts/
helm repo update
helm pull s9s/ccxdeps --version ">=0.6.29" --untar
```

The last command creates a `ccxdeps` folder with the chart and its OpenShift settings, `ccxdeps/values-openshift.yaml`. If Helm cannot find a matching version, run `helm repo update` again.

## Step 2: Prepare the ingress

CCX is exposed through the Kubernetes Gateway API. The `ccxdeps` chart includes [Envoy Gateway](https://gateway.envoyproxy.io/), which handles the traffic.

OpenShift already provides the Gateway API CRDs and does not allow other charts to install them. Install only the CRDs that belong to Envoy Gateway:

```bash
helm template eg-crds oci://docker.io/envoyproxy/gateway-crds-helm \
  --version v1.9.1 \
  --set crds.gatewayAPI.enabled=false \
  --set crds.envoyGateway.enabled=true \
  | oc apply --server-side -f -
```

The version must match the `gateway-helm` version in `ccxdeps/Chart.yaml`, which is `v1.9.1` for `ccxdeps` 0.6.29.

Then create a file called `ccxdeps-values.yaml`:

```yaml
envoy-gateway:
  enabled: true
gatewayAPI:
  clusterIssuer:
    create: false # you provide the TLS certificates
```

:::note

Envoy Gateway is installed once per cluster. If another `ccxdeps` installation in the cluster already runs it, skip the CRDs and use this file instead:

```yaml
gatewayAPI:
  enabled: true
```

:::

## Step 3: Install the dependencies

```bash
helm install ccxdeps ./ccxdeps -n ccx \
  -f ccxdeps/values-openshift.yaml \
  -f ccxdeps-values.yaml
```

This installs PostgreSQL, MySQL, NATS, VictoriaMetrics, Loki and Envoy Gateway. It usually takes a few minutes. Wait until both databases are ready before you continue:

```bash
oc get postgresql,innodbcluster -n ccx
```

PostgreSQL must show `Running` and MySQL must show `ONLINE`:

```
NAME                                TEAM   VERSION   PODS   VOLUME   ...   STATUS
postgresql.acid.zalan.do/acid-ccx   acid   14        1      10Gi     ...   Running

NAME                                     STATUS   ONLINE   INSTANCES   ROUTERS   ...
innodbcluster.mysql.oracle.com/ccxdeps   ONLINE   1        1           1         ...
```

Also check that the gateway class shows `True` under `ACCEPTED`:

```bash
oc get gatewayclass envoy-gateway
```

For production sizing and backups, see the [MySQL](Mysql-Operator-Installation.md) and [PostgreSQL](Postgres-Operator-Installation.md) pages.

## Step 4: Create the secrets

Create these secrets **before** you install CCX.

### OpenStack credentials

Save the following as `openstack-secrets.yaml` and fill in the values from your OpenStack RC file and your S3 storage:

```yaml
apiVersion: v1
kind: Secret
metadata:
  name: openstack
type: Opaque
stringData:
  MYCLOUD_AUTH_URL: https://keystone.example.com:5000/v3
  MYCLOUD_USERNAME: <username>
  MYCLOUD_PASSWORD: <password>
  MYCLOUD_PROJECT_ID: <project-id>
  MYCLOUD_USER_DOMAIN: <user-domain-name>
---
apiVersion: v1
kind: Secret
metadata:
  name: openstack-s3
type: Opaque
stringData:
  MYCLOUD_S3_ENDPOINT: s3.example.com # without https://
  MYCLOUD_S3_ACCESSKEY: <access-key>
  MYCLOUD_S3_SECRETKEY: <secret-key>
  MYCLOUD_S3_INSECURE_SSL: "false"
```

Use the project **ID** and the user domain **name**. CCX signs in with a username and password, OpenStack application credentials are not supported.

Then create the secrets and delete the file:

```bash
oc apply -n ccx -f openstack-secrets.yaml
rm openstack-secrets.yaml
```

:::important

`MYCLOUD` is the name of your cloud in uppercase. It must match the cloud code `mycloud` in step 5. If you call your cloud `acme`, use `ACME_AUTH_URL` and so on here, and `acme` in step 5.

:::

The CCX installation stops if either secret is missing.

### TLS certificates

The second secret must have the same name as your ClusterControl DNS name:

```bash
oc create secret tls ccx-tls -n ccx --cert=ccx.crt --key=ccx.key
oc create secret tls cc.example.com -n ccx --cert=cc.crt --key=cc.key
```

### Password for database logs

The database virtual machines send their logs to `https://ccx.example.com/loki`. Protect this address with a password:

```bash
htpasswd -nbs ccx '<log-password>' > .htpasswd
oc create secret generic loki-basic-auth -n ccx --from-file=.htpasswd
rm .htpasswd
```

:::warning

Do not skip this step. Without the password, anyone who can reach `ccx.example.com` can read the database logs.

:::

## Step 5: Install CCX

Create a file called `ccx-values.yaml`. Replace the example names and all values in `<...>`, and use the same log password as in step 4:

```yaml
ccxFQDN: ccx.example.com
ccFQDN: cc.example.com

ccx:
  cloudSecrets:
    - openstack
    - openstack-s3
  ingress:
    controller: gatewayAPI
    ssl:
      secretName: ccx-tls
  config:
    clouds:
      - code: mycloud # must match the MYCLOUD prefix in step 4
        name: MyCloud
        instance_types:
          - code: <flavor-name>
            name: Small
            type: <flavor-name>
            cpu: 2
            ram: 4
            disk_size: 80 # database disk in GB
        volume_types:
          - code: <volume-type>
            name: Fast storage
            info: Optimized for performance
            has_iops: false
            size:
              min: 80
              default: 100
              max: 1000
        network_types:
          - code: public
            name: Public
            info: Access to the public IPs is controlled by a firewall.
            in_vpc: false
        regions:
          - code: <region>
            display_code: <region>
            name: Stockholm
            city: Stockholm
            country_code: SE
            continent_code: EU
            availability_zones:
              - code: <availability-zone>
                name: az1
  services:
    deployer:
      config:
        openstack_vendors:
          mycloud:
            project_id: <project-id>
            floating_network_id: <public-network-id>
            network_id: <private-network-id>
            regions:
              <region>:
                image_id: <image-id>
                secgrp_name: ccx-common

loki:
  htpasswdSecret: loki-basic-auth
fluentbit:
  auth:
    http_user: ccx
    http_passwd: <log-password>

cmon:
  license: <base64-encoded license key>
```

For `cmon.license`, encode the license key exactly as you received it, even if it already looks encoded:

```bash
tr -d '[:space:]' < license.txt | base64 | tr -d '\n'
```

Flavor, volume type, region and availability zone names are case-sensitive and must match OpenStack exactly. For all options, see the [OpenStack](Cloud-Providers/openstack/openstack.md) page.

CCX detects OpenShift by itself, so it needs no OpenShift-specific values:

```bash
helm install ccx s9s/ccx --version ">=1.59.0" -n ccx \
  -f ccx-values.yaml --timeout 10m
```

By default, users must confirm their email address and have a subscription before they can create a datastore. If you have not set up email or billing, see `REQUIRE_EMAIL_VERIFICATION` and `REQUIRE_SUBSCRIPTION` in [Configuring Helm](Configuring-Helm-Install.md#common-configs).

## Step 6: Connect your DNS names

Check whether the gateway has an external address:

```bash
oc get svc ccx-gateway -n ccx
```

### The service has an EXTERNAL-IP

Point both DNS names to that address.

### EXTERNAL-IP stays pending

Your cluster has no load balancer support, which is common on bare metal. Send the traffic through the OpenShift router instead, with one passthrough route for each name:

```bash
oc create route passthrough ccx -n ccx \
  --service=ccx-gateway --port=https-443 \
  --hostname=ccx.example.com

oc create route passthrough cc -n ccx \
  --service=ccx-gateway --port=https-443 \
  --hostname=cc.example.com
```

Then point both DNS names to the OpenShift router. In this setup `oc get gateway` shows `PROGRAMMED: False`, because the gateway has no address of its own. CCX still works.

## Step 7: Verify the installation

1. Check that all pods are `Running` or `Completed`:

   ```bash
   oc get pods -n ccx
   ```

2. Check which SCC each pod uses:

   ```bash
   oc get pods -n ccx -o custom-columns='POD:.metadata.name,SCC:.metadata.annotations.openshift\.io/scc'
   ```

   Every pod must show `restricted-v2` or `nonroot-v2`. Neither of them allows a container to run as root.

3. Check that the database logs are protected. This command must print `401`:

   ```bash
   curl -s -o /dev/null -w '%{http_code}\n' -H 'X-Scope-OrgID: ccx' https://ccx.example.com/loki/api/v1/labels
   ```

4. Open `https://ccx.example.com/auth/register?from=ccx`, register a user and deploy a small test datastore.

## Security on OpenShift

| Component | SCC | Granted by |
|---|---|---|
| CCX and ClusterControl | `restricted-v2` | OpenShift default, no extra permissions |
| VictoriaMetrics | `restricted-v2` | OpenShift default, no extra permissions |
| PostgreSQL, MySQL, their operators, NATS, Loki, Alertmanager | `nonroot-v2` | `ccxdeps`, when you use `values-openshift.yaml` |
| Envoy Gateway | `nonroot-v2` | `ccxdeps`, when you use `values-openshift.yaml` |

`nonroot-v2` is needed because these components run with fixed, non-root user IDs. It is granted only to their own service accounts in the CCX project, not to the `default` service account.

Keep `cmon.coreDumpEnable` set to `false`, which is the default. Core dumps need a privileged root container, which OpenShift blocks.

### Restrict access to the admin portal

We recommend that `cc.example.com` is not open to the public. If you use routes, limit it to your own network on the route:

```bash
oc annotate route cc -n ccx haproxy.router.openshift.io/ip_whitelist="198.51.100.0/24"
```

Do not rely on `ccx.ingress.whitelist` together with routes. The gateway then sees the address of the OpenShift router, not the address of the visitor.

## Upgrading

Always include `values-openshift.yaml` when you upgrade `ccxdeps`. Without it, the permissions the pods need are removed.

```bash
helm repo update
rm -r ./ccxdeps
helm pull s9s/ccxdeps --version ">=0.6.29" --untar
helm upgrade ccxdeps ./ccxdeps -n ccx \
  -f ccxdeps/values-openshift.yaml \
  -f ccxdeps-values.yaml
```

If the `gateway-helm` version in `ccxdeps/Chart.yaml` has changed, run the CRD command from [step 2](#step-2-prepare-the-ingress) with the new version before `helm upgrade`.

Before you upgrade, follow [Upgrading the Control Plane](../Day2/Upgrading-the-Control-Plane.md), which covers backups and the `ccx` chart.

## Uninstalling

:::danger

This permanently deletes the CCX databases, metrics, logs and every secret in the project. Delete your datastores in CCX first, otherwise their virtual machines keep running in your cloud.

:::

Run the commands in this order. The operators must still be running when the databases are deleted:

```bash
helm uninstall ccx -n ccx
oc delete innodbcluster/ccxdeps postgresql/acid-ccx -n ccx
helm uninstall ccxdeps -n ccx
oc delete project ccx
```

The CRDs stay in the cluster, and so do a few cluster-wide Envoy Gateway objects. If no other CCX installation uses them, remove the Envoy Gateway objects too:

```bash
oc delete mutatingwebhookconfiguration envoy-gateway-topology-injector.ccx
oc delete clusterrole,clusterrolebinding ccxdeps-envoy-gateway-certgen:ccx
```

To install again, wait until the project is gone and start from step 1. Do not reinstall `ccxdeps` into a project that still has data from an earlier installation, because PostgreSQL can then fail to start.

## Troubleshooting

| Problem | Cause and solution |
|---|---|
| Pods are missing, and `oc get events -n ccx` shows `unable to validate against any security context constraint` | `ccxdeps` was installed without `values-openshift.yaml`, or with a version older than 0.6.29. Run the `helm upgrade` command under [Upgrading](#upgrading). |
| `Missing secret defined in .Values.ccx.cloudSecrets` | The `openstack` or `openstack-s3` secret does not exist in the `ccx` project. See [step 4](#step-4-create-the-secrets). |
| The PostgreSQL log repeats `waiting for leader to bootstrap` | Data from an earlier installation is still in the project. If you do not need it, follow [Uninstalling](#uninstalling) and install again. |
| `Gateway API Custom Resource Definitions are managed by the Ingress Operator and may not be modified` | `ccxdeps` was installed without `values-openshift.yaml`. Include the file and try again. |
| `no matches for kind "EnvoyProxy"` | The Envoy Gateway CRDs are missing. See [step 2](#step-2-prepare-the-ingress). |
| A datastore fails to deploy | Check the `ccx-common` security group, your OpenStack quota and the IDs in `ccx-values.yaml`. See [Deployment Fails](Tutorial-openstack.md#deployment-fails). |
| The browser cannot connect or shows a certificate error | Check that both [TLS secrets](#tls-certificates) exist and that `oc get httproute -n ccx` lists the CCX routes. |

For anything else, see the [Troubleshooting Guide](../Troubleshooting/Troubleshooting.md) or [contact support](../Troubleshooting/Support.md).
