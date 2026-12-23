# Deploy a datastore

A datastore is a managed database service with one or more nodes. Use the **Create datastore** wizard to choose the database, the configuration, the cloud, the instance size and the network.

## Prerequisites

- A CCX account.
- For a private datastore, a VPC in the cloud and region where you deploy. You can create the VPC from the wizard, or before you start on the **VPCs** tab.
- Optional: a [parameter group](Parameter-group.md) if you want to deploy with your own database parameters.

## Deploy a datastore

1. On the **Datastores** tab, click **Create datastore**. You can also click **Create** in the top bar and select **Datastore**.
2. On the **Database** step, select the database. The versions offered depend on your CCX installation. See [Supported databases](../Reference/Supported-Databases.md).
3. On the **Configuration** step, select the configuration and the number of nodes. The options differ per database. See [Database-specific options](#database-specific-options).
4. Optional: open **Advanced Settings** and set any of these:
    - **Tags**: up to 12 tags to label the datastore.
    - **Parameter Group** (under **DB Settings**): the parameter group to apply to the datastore.
    - **Notification Recipients** (under **Email Notifications**): the email addresses that receive notifications, separated by semicolons (`;`).
5. On the **Cloud service** step, select the cloud provider and the region.
6. On the **Resources** step, select:
    - **Instance**: the size of each node, in vCPUs and GB of RAM.
    - **Volume type**: the type of storage volume.
    - **Storage size**: the size of the storage volume of each node. The minimum and maximum depend on the volume type and your CCX installation. The dialog shows the allowed range.
7. On the **Network settings** step, select the **Network type**:
    - **Private**: the datastore is reachable only from a VPC. Select a VPC or create one.
    - **Public**: the datastore has public addresses. Only [trusted sources](Firewall.md) can connect.
8. Select where the nodes run:
    - With one node, select a zone.
    - With two or more nodes, select **Single AZ** to place all nodes in one availability zone, or **Multi AZ** to place each node in its own availability zone.
9. On the **Preview** step, check your choices.
10. Click **Finish**.

The new datastore appears on the **Datastores** tab with the status **Deploying...** and its progress in percent. When the status changes to **Available**, the datastore is ready. A small PostgreSQL datastore takes about five minutes. See [Datastore statuses](../Reference/Datastore-Statuses.md).

To connect, open the datastore. The **Overview** tab shows the connection information. Add your client's IP address as a trusted source first: see [Firewall](Firewall.md).

:::warning

You cannot change the network type after deployment. To move a datastore from a public to a private network, or the other way, deploy a new datastore and copy the data. See [Export data](Export-Data.md).

:::

:::note

When the disk of a node is 90% full or more, the datastore becomes read-only. Turn on auto scaling of storage to prevent this. See [Datastore settings](Datastore-settings.md).

:::

## Database-specific options

### MySQL and MariaDB

- **Primary / Replicas** (shown as **Master / Replicas** in the console, recommended): asynchronous replication. Deploy 1 primary, 1 primary and 1 replica, or 1 primary and 2 replicas.
- **Multi-Primary** (shown as **Multi-Master** in the console): Galera replication. Every node accepts writes. Deploy 1 or 3 nodes.

On Multi-Primary, every table must have a primary key. Keep an odd number of nodes so the datastore keeps quorum.

### PostgreSQL

PostgreSQL uses **Streaming Replication**. You can deploy 1 primary, 1 primary and 1 replica, or 1 primary and 2 replicas.

The pgvector, PostGIS and pgAudit extensions are available from PostgreSQL 15. See [Extensions](../Reference/Products/PostgreSQL/extensions.md).

### Valkey

Valkey uses **Sentinel** for automatic failover. You can deploy 1 primary, or 1 primary and 2 replicas.

The Valkey/JSON and Valkey/Search extensions are available.

### Microsoft SQL Server

Microsoft SQL Server is offered with a Standard edition license by default, and it is not available in every CCX installation. There are two configurations:

- **Always On** (shown as **Always On (async commit mode)** in the console, recommended): 1 primary and 1 secondary, with asynchronous commit.
- **Single server**: one node. You cannot add nodes to a Single server datastore.

See [Limitations](../Reference/Products/MSSQLServer/limitations.md).

## Related

- [Scale a datastore](Scale-a-Datastore.md)
- [Firewall](Firewall.md)
- [Parameter groups](Parameter-group.md)
- [Supported databases](../Reference/Supported-Databases.md)
