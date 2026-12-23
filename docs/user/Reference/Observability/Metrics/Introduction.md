# Metrics

CCX collects system and database metrics from every node of a datastore. You can view them in the CCX UI, or collect them with your own Prometheus server.

## View metrics in the CCX UI

1. Open the datastore and go to the **Monitoring** tab.
2. Under **Chart set**, select **System** for operating-system metrics, or **Database nodes** for database metrics.
3. Under **Node**, select a node. On the **Database nodes** chart set, **Summary** shows a few key charts for all nodes together. Select a single node to see every chart for that node.
4. Under **Preset ranges**, select **30 min**, **1 hour**, **1 day** or **1 week**.

The charts refresh every 30 seconds while **Refresh (30s)** is turned on.

Monitoring starts a few minutes after a datastore is deployed. Until then, the charts show "There is no data to display".

## Collect metrics with Prometheus

Every node runs Prometheus exporters: `node_exporter` for system metrics, and an exporter for the database. CCX serves them over HTTPS, so you can scrape them with your own Prometheus server. Access is controlled by the trusted sources on the **Firewall** tab. See [Scrape datastore metrics with Prometheus](../../../Howto/TLS-for-Metrics.md).

## Available metrics

- [System](System.md)
- [MySQL and MariaDB](MySQL-and-MariaDB.md)
- [PostgreSQL](PostgreSQL.md)
- [Valkey](Valkey.md)
- [Microsoft SQL Server](SQL-Server.md)
- [Redis (legacy)](Redis.md)
