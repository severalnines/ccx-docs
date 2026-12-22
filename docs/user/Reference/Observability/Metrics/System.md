# System metrics

These charts are on the **Monitoring** tab when **Chart set** is **System**. They show one node at a time: select the node under **Node**.

| Chart | What it shows |
| --- | --- |
| Load average | The number of processes running or waiting for CPU on the node, averaged over time. A value that stays above the number of CPUs means the node is overloaded. |
| CPU usage | How busy the CPUs are, split into system and user time. |
| RAM usage | Memory used and available, in GB. |
| Network usage | Data received and sent per second. |
| Disk space usage | Storage used and available, in GB. The datastore becomes read-only when 90% or more is used. |
| Disk IO utilization | How busy the disk is, as a percentage of time. |
| Disk IOPS | Read and write operations per second. |
| Disk throughput | Data read from and written to the disk per second. |

If disk space keeps growing, turn on automatic storage scaling, or increase the storage size. See [Datastore settings](../../../Howto/Datastore-settings.md) and [Scale a datastore](../../../Howto/Scale-a-Datastore.md).
