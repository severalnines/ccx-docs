# Valkey metrics

These charts are on the **Monitoring** tab when **Chart set** is **Database nodes**. The values come from the Valkey [`INFO`](https://valkey.io/commands/info/) command.

| Chart | What it shows |
| --- | --- |
| Blocked clients | Clients waiting on a blocking command, such as `BLPOP`. |
| Memory used | Memory used by Valkey, in bytes. |
| Connected clients | Clients connected to the node. |
| Commands per second | Commands processed per second. |
| Total keys | Keys stored on the node. |
| Replica lag | How far, in seconds, the replicas are behind the primary. |
