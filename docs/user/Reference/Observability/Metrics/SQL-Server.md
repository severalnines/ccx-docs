# Microsoft SQL Server metrics

These charts are on the **Monitoring** tab when **Chart set** is **Database nodes**. Select a node under **Node** to see them.

| Chart | What it shows |
| --- | --- |
| Transactions | Transactions started per second on the node. |
| Process stats | The number of sessions in each state: `running`, `runnable`, `sleeping`, `dormant`, `background` and `done`. Many `runnable` sessions can mean that the node is short of CPU. |

The chart titles can differ slightly between versions of the CCX UI.

For system metrics, such as CPU, memory and disk usage, see [System metrics](System.md).
