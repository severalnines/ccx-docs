# PostgreSQL metrics

These charts are on the **Monitoring** tab when **Chart set** is **Database nodes**. **Summary** shows **INSERT**, **UPDATE**, **DELETE**, **SELECT (fetched)**, **SELECT (returned)** and **Active sessions** for all nodes. Select a node under **Node** to see all the charts below.

The values come from the PostgreSQL statistics views. [The cumulative statistics system](https://www.postgresql.org/docs/current/monitoring-stats.html) in the PostgreSQL manual describes them.

| Chart | What it shows |
| --- | --- |
| SELECT (fetched) | Rows fetched by queries. |
| SELECT (returned) | Rows returned by queries. Many more rows returned than fetched means that queries scan rows they do not use. |
| INSERT | Rows inserted. |
| UPDATE | Rows updated. |
| DELETE | Rows deleted. |
| Active sessions | Connections that are running a query. |
| Idle sessions | Connections that are open but not running a query. |
| Idle sessions in transaction | Connections inside an open transaction that are not running a query. Long-lived idle transactions hold locks and block vacuum. |
| Idle sessions in transaction (aborted) | Connections inside a transaction in which a statement failed. The transaction must be rolled back before the connection can be used again. |
| Lock tables | Locks held in the database. |
| Checkpoints requested and timed | Checkpoints started on a schedule (timed) and checkpoints forced by WAL volume (requested). Many requested checkpoints can mean that `max_wal_size` is too small. |
| Checkpoint sync time | Time spent syncing checkpoint files to disk. |
| Checkpoint write time | Time spent writing checkpoint files to disk. |
| Disk IO utilization | How busy the disk of the node is. |
| Disk usage | Storage used on the node. |
| Disk latency | Time the disk takes to complete read and write requests. |
