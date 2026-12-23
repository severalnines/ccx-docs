# Redis metrics (legacy)

:::note

Redis is no longer offered for new datastores. This page is for existing Redis datastores. For new datastores, see [Valkey metrics](Valkey.md).

:::

These charts are on the **Monitoring** tab when **Chart set** is **Database nodes**. The values come from the Redis `INFO` command.

| Chart | What it shows |
| --- | --- |
| Blocked clients | Clients waiting on a blocking command, such as `BLPOP`. |
| Memory used | Memory used by Redis, in bytes. |
| Connected clients | Clients connected to the node. |
| Cache22 commands per sec | Commands processed per second. |
| Total keys in Cache22 | Keys stored on the node. |
| Slave lag | How far, in seconds, the replicas are behind the primary. |
