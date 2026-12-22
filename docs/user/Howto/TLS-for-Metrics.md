# Scrape datastore metrics with Prometheus

Available from CCX 1.53.

Every datastore node runs a node exporter for system metrics and a database exporter for database metrics. CCX serves the metrics of these exporters over HTTPS. You can scrape them into your own Prometheus, or any monitoring system that supports the Prometheus HTTP service discovery format, to monitor the datastore together with the rest of your systems.

## Prerequisites

- A datastore in the **Available** state.
- A Prometheus server.
- The IP address of the Prometheus server added as a trusted source on the **Firewall** tab of the datastore. CCX serves the metrics only to the trusted sources of the datastore. See [Manage trusted sources](Firewall.md).
- The ID of the datastore. The **Overview** tab shows it under **General information**, in **Name and ID**.
- The domain of your CCX UI: the domain in the address bar of your browser when the CCX UI is open, for example `ccx.example.com`. This is not the host name of the datastore.

## Add the datastore to Prometheus

CCX has a service discovery endpoint for each datastore. It returns the metrics endpoints of all exporters on all nodes of the datastore, in the [Prometheus HTTP SD](https://prometheus.io/docs/prometheus/latest/http_sd/) format. When you scale the datastore, the list changes with it.

1. Add a scrape job to the Prometheus configuration file, for example `prometheus.yml`:

    ```yaml
    scrape_configs:
      - job_name: 'my-datastore'
        http_sd_configs:
          - url: 'https://<CCX_DOMAIN>/metrics/<DATASTORE_ID>/targets'
    ```

    Replace `<CCX_DOMAIN>` with the domain of your CCX UI and `<DATASTORE_ID>` with the ID of the datastore.

2. Reload or restart Prometheus.
3. Open the **Status** menu of the Prometheus UI and select **Targets**.

The job lists one target per exporter on each node, with the state **UP**. If the state is **DOWN** or the job has no targets, check that the IP address of the Prometheus server is a trusted source of the datastore.

## Labels

Each target has these labels, which you can use to filter and group the metrics:

```json
{
  "labels": {
    "datastore_name": "example datastore",
    "datastore_uuid": "50e4db2a-85cd-4190-b312-e9e263045b5b",
    "exporter_name": "postgres_exporter",
    "instance": "db-6ae82.50e4db2a-85cd-4190-b312-e9e263045b5b.ccx.example.com",
    "node_name": "db-6ae82",
    "node_role": "replica"
  }
}
```

## Metrics endpoints

The service discovery endpoint gives Prometheus these URLs. You can also scrape a single exporter directly:

```text
https://<CCX_DOMAIN>/metrics/<DATASTORE_ID>/<NODE_NAME>/<EXPORTER_NAME>
```

`<NODE_NAME>` is the short node name, such as `db-6ae82`, not the full host name.

Each node has `node_exporter` and the exporter of its database:

| Database | Exporter name |
|---|---|
| MariaDB, MySQL | `mysqld_exporter` |
| PostgreSQL | `postgres_exporter` |
| Valkey | `redis_exporter` |
| Microsoft SQL Server | `mssql_exporter` |
| All databases (system metrics) | `node_exporter` |

Valkey is compatible with Redis, and Valkey datastores use the Redis exporter, so the exporter name is `redis_exporter`.

## Related

- [Manage trusted sources](Firewall.md)
