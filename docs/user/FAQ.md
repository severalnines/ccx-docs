# Frequently asked questions

## Availability

### Does CCX provide high availability?

Yes. Choose a configuration with more than one node when you [deploy the datastore](Howto/Deploy-a-Datastore.md): Primary / Replicas (shown as Master / Replicas in the console) or Multi-Primary (shown as Multi-Master) for MariaDB and MySQL, Streaming Replication for PostgreSQL, Sentinel for Valkey, or Always On (shown as Always On (async commit mode)) for Microsoft SQL Server. If the primary fails, CCX promotes a replica to be the new primary. A datastore with one node has no failover.

### Does CCX support multiple availability zones?

Yes, if the region of your cloud provider has more than one availability zone. When you deploy a datastore with two or more nodes, select **Multi AZ** to place each node in its own availability zone. See [Deploy a datastore](Howto/Deploy-a-Datastore.md).

## Configuration

### Can I change the database configuration?

Yes, with a parameter group. Create a parameter group with the values you need and assign it to the datastore. CCX then applies the values to every node. See [Parameter groups](Howto/Parameter-group.md). Some parameters take effect only after a node restarts. See [Reboot a node](Howto/Reboot-a-node.md).

CCX offers only the parameters that are safe to change on a managed datastore. Parameter groups are not available for Microsoft SQL Server.

## Connections

### Why can't I connect to my datastore?

A datastore accepts connections only from trusted sources. Add the IP address or CIDR range of your client on the **Firewall** tab. See [Manage trusted sources](Howto/Firewall.md).

### Can I send writes to the primary and reads to the replicas?

Yes. The primary accepts reads and writes. The replicas are read-only. The **Overview** tab shows a primary endpoint and a replica endpoint. Send writes to the primary endpoint and reads to the replica endpoint.

### Does CCX provide a load balancer for read replicas?

No. CCX uses DNS for the replica endpoint. If you need a load balancer, such as HAProxy or ProxySQL, run and manage it yourself. Place it as close as possible to your application.

## Storage

### What happens when the disk fills up?

A datastore becomes read-only when a disk is 90% full. Turn on **Auto scaling storage size** so that CCX grows the storage by 20% when the used space exceeds 75%. See [Change datastore settings](Howto/Datastore-settings.md). You can also increase the storage yourself. See [Scale a datastore](Howto/Scale-a-Datastore.md).

## Backups and data

### Are backups automatic?

Yes. CCX backs up every datastore on a schedule. You can edit or pause the schedules and set how many days CCX keeps the backups. See [Back up and restore a datastore](Howto/Restore-backup.md).

### Can I back up my data outside CCX?

You cannot download CCX backups. To keep your own copy, make a logical dump with the database's own tools. See [Export data or copy it to another datastore](Howto/Export-Data.md).

### Can I import data from outside CCX?

Yes. Load a dump with the database's own tools, or replicate from an external database. See:

- [Import data into MySQL](Reference/Products/MySQL/Importing-Data.md)
- [Import data into MariaDB](Reference/Products/MariaDb/Importing-Data.md)
- [Import data into PostgreSQL](Reference/Products/PostgreSQL/Importing-Data.md)
- [Import data from Amazon RDS](Reference/Products/MySQL/Importing-Data-from-AWS-RDS.md)
- [Import data from Google Cloud SQL](Reference/Products/MySQL/Importing-Data-from-GCP.md)

## Upgrades

### Does CCX upgrade the database automatically?

CCX keeps the operating system and the database software updated with security patches, within the same major version. When an update is available, the **Maintenance** section of the **Settings** tab shows it. You apply it at once, or CCX applies it in the maintenance window.

CCX does not upgrade to a new major version. To move to a new major version, deploy a new datastore with that version and copy the data into it. See [Upgrades and lifecycle management](Howto/Upgrade-Lifecycle-mgmt.md) and [Export data or copy it to another datastore](Howto/Export-Data.md).
