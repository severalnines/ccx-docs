# Scale a datastore

You can scale a datastore in three ways:

- **Scale out or in**: add or remove nodes.
- **Scale up or down**: move the datastore to a larger or smaller instance size. CCX does not resize a node in place. You add nodes of the new size, promote one of them to primary, and remove the old nodes.
- **Scale storage**: grow the storage of all nodes.

## Prerequisites

- A datastore in the **Available** state.
- A configuration that supports scaling. You cannot add or remove nodes on Microsoft SQL Server datastores: a Single server datastore has one node, and a Standard edition license limits Always On to two nodes. You can still grow their storage. See [Limitations](../Reference/Products/MSSQLServer/limitations.md).

## Scale out

Scaling out adds nodes to the datastore:

- In a **Primary / Replicas** (shown as **Master / Replicas** in the console), **Streaming Replication** or **Sentinel** configuration, the new nodes are replicas.
- In a **Multi-Primary** (shown as **Multi-Master** in the console) configuration, the new nodes are primaries. Keep an odd number of nodes, so that the datastore keeps quorum.

1. Open the datastore and go to the **Nodes** tab.
2. Click **Nodes Configurations**, then **Scale Nodes**.
3. Move the slider to the number of nodes you want. The current number is marked **(Current Configuration)**.
4. For each new node, select the **Availability Zone** and the **Instance Size**. If you leave them empty, the new node gets the availability zone and instance size of the primary.
5. Click **Save**.

![Scale Nodes dialog that adds two replicas of a larger instance size](../images/scale_out_and_up_from_2_to_4.png)

The node counts you can choose depend on the database and configuration (by default at most 3 nodes: 1, 2 or 3, or 1 or 3 for Multi-Primary and Valkey). If the datastore already has the maximum, scale in first.

CCX adds the nodes. Follow the progress on the **Events & Logs** tab. When the job finishes, the new nodes appear on the **Nodes** tab.

## Scale in

Scaling in removes replicas, or primaries in a Multi-Primary configuration. You cannot remove the primary of a Primary / Replicas, Streaming Replication or Sentinel datastore. Promote another node first.

1. Go to the **Nodes** tab.
2. Click **Nodes Configurations**, then **Scale Nodes**.
3. Move the slider to the number of nodes you want to keep.
4. Select the nodes to remove.
5. Click **Save**.

![Scale Nodes dialog with two replicas marked as will be removed](../images/scale_down_2nodes.png)

## Scale up or down

To change the instance size of a Primary / Replicas, Streaming Replication or Sentinel datastore:

1. [Scale out](#scale-out) with nodes of the new instance size. The node counts you can choose depend on the database and configuration (by default at most 3 nodes). If the datastore already has the maximum, scale in first.
2. [Promote](Promote-a-replica.md) one of the new nodes to primary.
3. [Scale in](#scale-in) and remove the nodes with the old instance size.

On a Multi-Primary datastore, skip the promotion: add the new nodes, then remove the old ones. End with an odd number of nodes.

## Scale storage

You can only grow the storage. You cannot shrink it.

1. Go to the **Nodes** tab.
2. Click **Nodes Configurations**, then **Edit Storage**.
3. Enter the new **Storage capacity**. It must be at least 10 GB larger than the current size. The maximum depends on the volume type and your CCX installation. The dialog shows the allowed range.
4. Click **Save**.

CCX grows the volumes of all nodes while the datastore keeps running. On clouds that cannot resize a volume in place, and when you change the volume type, CCX replaces the nodes one at a time with a roll-forward upgrade. See [Upgrades and lifecycle management](Upgrade-Lifecycle-mgmt.md).

:::tip

Turn on **Auto scaling storage size** so that CCX grows the storage before the disk fills up. See [Datastore settings](Datastore-settings.md#turn-on-auto-scaling-of-storage).

:::

## Related

- [Promote a replica](Promote-a-replica.md)
- [Deploy a datastore](Deploy-a-Datastore.md)
- [Datastore settings](Datastore-settings.md)
