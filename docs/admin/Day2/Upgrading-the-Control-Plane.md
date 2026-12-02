# Upgrading the Control Plane

:::danger
Downgrades are not supported. Always upgrade sequentially — never skip versions.
:::

## Overview

The CCX control plane consists of two Helm releases:

- **ccx** — the core platform (cmon, ccx-backend, UI, runner services)
- **ccxdeps** — supporting infrastructure (MySQL InnoDB cluster, PostgreSQL operator, NATS, Loki, etc.)

Both releases may need to be upgraded. Check the Changelog for each version to determine if a ccxdeps upgrade is also required.

## Pre-upgrade checklist

Before upgrading, run through the following:

1. **Check pod health** — all pods should be Running/Ready:
   ```bash
   kubectl get pods -n ccx
   ```

2. **Scale down cmon and the state worker** — this stops new cmon jobs and datastore state changes while you take backups, so the database dumps and the Kubernetes resource backup below match each other:
   ```bash
   kubectl -n ccx scale statefulset cmon --replicas=0
   kubectl -n ccx scale deployment ccx-state-worker --replicas=0

   # Wait until both are gone
   kubectl -n ccx wait --for=delete pod -l app=cmon --timeout=5m
   kubectl -n ccx wait --for=delete pod -l app=ccx-state-worker --timeout=5m
   ```
   You don't need to scale them back up after a successful upgrade: `helm upgrade` restores the replica counts from the chart. If the upgrade is cancelled, scale them back up yourself (`--replicas=1`, or your `cmon.replicas` value for cmon).

   :::warning
   If CCX is deployed with ArgoCD, turn off auto-sync and self-heal for the `ccx` Application first. Otherwise ArgoCD scales cmon and the state worker straight back up.
   :::

3. **Back up the cmon (MySQL) database** — the cmon DB contains cluster state and job history. Take a dump from whatever MySQL instance you are using (ccxdeps InnoDB cluster or an external database):
   ```bash
   mysqldump -h <mysql-host> -P 3306 -u <user> -p \
     --single-transaction --routines --events --set-gtid-purged=OFF cmon \
     > cmon_backup_$(date +%Y%m%d).sql

   # The last line must be "-- Dump completed on ..."
   tail -n 1 cmon_backup_*.sql
   ```
   - `--set-gtid-purged=OFF` lets the dump load back into a running InnoDB cluster during a rollback. Leave it out if your cmon database is MariaDB.
   - With ccxdeps, `<mysql-host>` is the `ccxdeps` Service. From outside the cluster, run `kubectl -n ccx port-forward svc/ccxdeps 3306:3306` and use `127.0.0.1`.
   - Don't pipe the dump out through `kubectl exec ... mysqldump > file`. The stream can be cut off while `kubectl` still exits 0, which leaves you with a truncated backup. Always check the last line.

4. **Back up the CCX PostgreSQL databases** — ccx-backend stores datastore metadata, credentials, and user data in several PostgreSQL databases (`ccx`, `ccx_backup`, `ccx_deployer`, `ccx_vpc`, `ccx_keycloak` and others, depending on the version and the features in use). List them on the server and dump each one:
   ```bash
   # Set PGPASSWORD or use ~/.pgpass, otherwise pg_dump asks for the password once per database
   DBS=$(psql -h <postgres-host> -U <user> -d postgres -At \
     -c "SELECT datname FROM pg_database WHERE NOT datistemplate AND datname <> 'postgres'")

   for db in $DBS; do
     pg_dump -h <postgres-host> -U <user> -d "$db" \
       > "ccx_postgres_${db}_$(date +%Y%m%d).sql"
   done

   # Every file must contain "PostgreSQL database dump complete"
   grep -L 'PostgreSQL database dump complete' ccx_postgres_*.sql
   ```
   - Use `pg_dump` and `psql` of the **same major version as the server** (`psql -At -c 'SHOW server_version'`). A newer `pg_dump` writes settings that an older server rejects on restore. For example, `pg_dump` 17 adds `SET transaction_timeout`, which PostgreSQL 14 doesn't know. To match versions, you can run the client from the official image, for example `docker run --rm -i --network host -e PGPASSWORD postgres:14 pg_dump ...`.
   - With ccxdeps, the `acid-ccx` Service has no pod selector, so it can't be port-forwarded. From outside the cluster, port-forward the primary pod instead: `kubectl -n ccx port-forward pod/acid-ccx-0 5432:5432`.

5. **Back up the Kubernetes resources CCX manages** — some CCX state is not in either database. It lives as Kubernetes objects in the CCX namespace, and a failed upgrade or a rollback can leave them changed or missing:

   | Kind | Objects | Why they matter |
   |---|---|---|
   | Secret | `com.severalnines.cmon.etc.cmon.d.cmon-*` | cmon configuration for each managed cluster |
   | Secret | `com.severalnines.cmon.var.lib.cmon.*` | cmon runtime state and keys |
   | Secret | `usr-*` | Per-datastore credentials and keys |
   | Secret | `tls-certificate-authority` | The CA that datastore certificates are issued from |
   | Service | `usr-*` | `ExternalName` services that ExternalDNS publishes as datastore hostnames |
   | Ingress | `usr-*` | Per-datastore routes, for example metrics endpoints |

   Export them to a local directory:
   ```bash
   NAMESPACE=ccx
   BACKUP_DIR="ccx-k8s-backup-$(date +%Y%m%d)"
   mkdir -p "$BACKUP_DIR"

   backup_kind() {
     local kind="$1" prefix="$2" pattern="$3"
     kubectl get "$kind" -n "$NAMESPACE" -o name | grep -E "$pattern" | while read -r res; do
       kubectl get "$res" -n "$NAMESPACE" -o yaml > "$BACKUP_DIR/${prefix}-${res#*/}.yaml"
     done || true
   }

   backup_kind secrets   secret  '^secret/(com\.severalnines\.cmon\.etc\.cmon\.d\.cmon-|com\.severalnines\.cmon\.var\.lib\.cmon\.|usr-|tls-certificate-authority$)'
   backup_kind services  service '^service/usr-'
   backup_kind ingresses ingress '^ingress\.networking\.k8s\.io/usr-'

   ls "$BACKUP_DIR" | sed 's/-.*//' | sort | uniq -c
   ```
   Check that the `secret` and `service` counts are not zero if you have any datastores.

   :::warning
   The backup contains Secrets in plain base64. Store it somewhere with restricted access, and delete it once the upgrade is verified.
   :::

   If you already run the scheduled export from [Disaster Recovery → Kubernetes resource export](Disaster-Recovery.md#kubernetes-resource-export), it covers the same objects. Run it once more now instead, so the archive is current.

6. **Back up your values files** — keep a copy of both `ccx-values.yaml` and `ccxdeps-values.yaml` before making any changes.

7. **Check current versions**, and note the current Helm revision of each release. You need them for a rollback:
   ```bash
   helm list -n ccx
   helm history ccx -n ccx --max 5
   helm history ccxdeps -n ccx --max 5
   ```

8. **Review the Changelog** for each intermediate version before upgrading.

## Upgrade path

The supported path is to upgrade one minor version at a time. If you are on version 1.45 and the current release is 1.49, you must apply:

```
1.45 → 1.46 → 1.47 → 1.48 → 1.49
```

Skipping versions is not supported and may result in failed database migrations.

## Performing the upgrade

### Step 1 — Update the Helm repo

```bash
helm repo update
```

### Step 2 — Upgrade ccxdeps (if required by the Changelog)

```bash
helm upgrade --install ccxdeps s9s/ccxdeps \
  --version <target-version> \
  -n ccx \
  --debug \
  --wait \
  -f ccxdeps-values.yaml
```

Wait for all pods to stabilize before proceeding:

```bash
kubectl get pods -n ccx -w
```

### Step 3 — Upgrade ccx

```bash
helm upgrade --install ccx s9s/ccx \
  --version <target-version> \
  -n ccx \
  --debug \
  --wait \
  -f ccx-values.yaml
```

Replace `<target-version>` with the target minor version (e.g. `1.47`).

The `--wait` flag will block until all Deployments and StatefulSets are ready, including the cmon database migration init-container.

### Step 4 — Repeat for each intermediate version

Repeat Steps 2–3 for each version increment until you reach the target version. Verify pod health between each step.

## Post-upgrade verification

After each version upgrade:

```bash
# All pods Running/Ready
kubectl get pods -n ccx

# cmon is healthy — should return "Ok"
kubectl exec -n ccx cmon-0 -c cmon -- \
  curl -sk 'https://localhost:9501/v2/controller?operation=ping' | grep -o '"request_status": *"[^"]*"'

# No failed jobs (ccx-migrate is deleted automatically when it succeeds)
kubectl get jobs -n ccx
```

If cmon does not respond within a few minutes after upgrade, check its logs:

```bash
kubectl logs -n ccx cmon-0 -c cmon --tail=100
```

## CRD upgrades

Some ccxdeps releases require manual CRD upgrades that Helm will not apply automatically. Check the Changelog and apply any CRD manifests listed there **before** running `helm upgrade` for that version.

Example (postgres-operator CRDs — required when upgrading ccxdeps from below 0.6.6):

```bash
kubectl apply -f https://raw.githubusercontent.com/zalando/postgres-operator/refs/heads/master/charts/postgres-operator/crds/operatorconfigurations.yaml
kubectl apply -f https://raw.githubusercontent.com/zalando/postgres-operator/refs/heads/master/charts/postgres-operator/crds/postgresqls.yaml
kubectl apply -f https://raw.githubusercontent.com/zalando/postgres-operator/refs/heads/master/charts/postgres-operator/crds/postgresteams.yaml
```

## Rollback procedure

Use this procedure when an upgrade fails and you can't fix it forward, for example when a database migration fails or cmon doesn't start on the new version. It returns the control plane to the state captured in the [pre-upgrade checklist](#pre-upgrade-checklist).

:::danger
A rollback is not a downgrade. The previous chart version can't run against a database that the new version has migrated. You must restore the database dumps taken before the upgrade. Any change made in CCX after those dumps is lost. Run the upgrade in a maintenance window so that no users make changes in between.
:::

You need these backups from the pre-upgrade checklist:

- The cmon database dump (`cmon_backup_<date>.sql`)
- The CCX PostgreSQL dumps, one per database (`ccx_postgres_<db>_<date>.sql`)
- The Kubernetes resource backup (`ccx-k8s-backup-<date>/`)
- The Helm revision numbers of `ccx` and `ccxdeps` before the upgrade

### Step 1 — Stop the CCX control plane

Stop every CCX service, so that nothing writes to the databases while you restore them. If you use ArgoCD, keep auto-sync and self-heal turned off for the `ccx` and `ccxdeps` Applications for the whole procedure.

```bash
kubectl -n ccx scale statefulset cmon --replicas=0
kubectl -n ccx get deployments -o name | grep -E '/(ccx-|store-|ccv2-)' \
  | xargs kubectl -n ccx scale --replicas=0

kubectl -n ccx wait --for=delete pod -l app=cmon --timeout=5m
kubectl -n ccx get pods
```

Only the ccxdeps pods (databases, operators, NATS, ExternalDNS and so on) should still be running.

### Step 2 — Roll back ccxdeps (only if it was upgraded)

Skip this step if you didn't upgrade ccxdeps, or if it upgraded cleanly and the databases are healthy.

```bash
helm history ccxdeps -n ccx
helm rollback ccxdeps <previous-revision> -n ccx --wait
kubectl get pods -n ccx
```

Helm doesn't roll back CRDs. If you applied new CRDs for the target version (see [CRD upgrades](#crd-upgrades)), check with the Changelog whether the previous operator version still works with them.

Wait until the MySQL and PostgreSQL pods are Running and Ready before you continue.

### Step 3 — Restore the cmon database

Drop the migrated `cmon` database and load the pre-upgrade dump:

```bash
mysql -h <mysql-host> -P 3306 -u <user> -p \
  -e "DROP DATABASE IF EXISTS cmon; CREATE DATABASE cmon;"

mysql -h <mysql-host> -P 3306 -u <user> -p cmon \
  < cmon_backup_<date>.sql
```

### Step 4 — Restore the CCX PostgreSQL databases

Drop each migrated database, re-create it with the same owner, and load its pre-upgrade dump. `WITH (FORCE)` needs PostgreSQL 13 or later:

```bash
DATE=<date>   # date suffix of the dump files, for example 20261202

for f in ccx_postgres_*_"$DATE".sql; do
  db=${f#ccx_postgres_}; db=${db%_"$DATE".sql}

  psql -h <postgres-host> -U <superuser> -d postgres \
    -c "DROP DATABASE IF EXISTS $db WITH (FORCE);" \
    -c "CREATE DATABASE $db OWNER <ccx-db-owner> TEMPLATE template0;"

  psql -h <postgres-host> -U <superuser> -d "$db" -v ON_ERROR_STOP=1 -q \
    -f "$f" > /dev/null || echo "RESTORE FAILED: $db"
done
```

- `TEMPLATE template0` is required with ccxdeps. The Zalando (Spilo) image puts the `metric_helpers` and `user_management` schemas into `template1`. A database created from `template1` already has them, so the dump fails with `schema "metric_helpers" already exists`.
- Use the same `psql` major version as for the backup (see [pre-upgrade checklist](#pre-upgrade-checklist), step 4).
- `<superuser>` needs the right to drop and create databases. With ccxdeps, use `postgres`; its password is in the `postgres.acid-ccx.credentials.postgresql.acid.zalan.do` secret.
- `<ccx-db-owner>` is the user that owned the databases before (`ccx` by default), so that ccx-backend can still log in with its existing credentials.

### Step 5 — Restore the Kubernetes resources

Remove the server-populated fields from the backed-up objects, then apply them. This uses [`yq`](https://github.com/mikefarah/yq) v4:

```bash
BACKUP_DIR=ccx-k8s-backup-<date>

for f in "$BACKUP_DIR"/*.yaml; do
  yq -i 'del(.metadata.uid, .metadata.resourceVersion, .metadata.creationTimestamp,
             .metadata.managedFields, .metadata.generation, .metadata.ownerReferences,
             .metadata.annotations."kubectl.kubernetes.io/last-applied-configuration",
             .status)' "$f"
done

kubectl apply -n ccx -f "$BACKUP_DIR"/
kubectl get secrets,svc,ingress -n ccx | grep -E 'usr-|cmon|tls-certificate-authority'
```

`kubectl apply` prints a warning per object that the `last-applied-configuration` annotation is missing. That is expected, because CCX creates these objects without `kubectl apply`.

This puts back any cmon configuration secrets, `usr-*` secrets, external services and datastore ingresses that the failed upgrade changed or deleted.

### Step 6 — Roll back ccx

Roll the `ccx` release back to the revision it had before the upgrade:

```bash
helm history ccx -n ccx
helm rollback ccx <previous-revision> -n ccx --wait
```

The database migration jobs run only on install and upgrade, not on rollback, so the restored databases stay as they are.

The rollback restores the replica counts of the previous revision, so the workloads you stopped in Step 1 start again. Check that nothing is left at 0:

```bash
kubectl -n ccx get statefulset,deployments
```

With `hpa.enabled: true`, the chart doesn't set a replica count for most deployments, so Helm leaves them at 0. An HPA doesn't scale up a deployment that is at 0, so scale them to 1 yourself and let the HPA take over:

```bash
kubectl -n ccx get deployments -o name | grep -E '/(ccx-|store-|ccv2-)' \
  | xargs kubectl -n ccx scale --replicas=1
```

### Step 7 — Verify and re-enable sync

1. Run the checks in [Post-upgrade verification](#post-upgrade-verification).
2. In the CCX UI, check that existing datastores are listed with the right status, and that you can open one.
3. If you use ArgoCD, set the Applications' target revision (or the chart version in your values repository) back to the previous version **before** you turn auto-sync back on. Otherwise ArgoCD runs the failed upgrade again.
4. Keep the backups until the cause of the failure is found and the upgrade has been completed successfully.
