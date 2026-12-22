# Managed service

CCX runs your database engine as a managed service in the cloud you select. This page describes what CCX does for you and what stays your responsibility.

## What CCX does

- Deploys, secures and configures the database engine on virtual machines (VMs) in your chosen cloud.
- Sets up replication for the configuration you choose and keeps the nodes connected to each other.
- Monitors the datastore and reacts to failures to keep it running.
- Backs up the datastore on a schedule.
- Applies security patches and updates in the maintenance window you set.

## What you do

With the CCX UI, the [Terraform provider](Howto/Terraform-provider.md) or the [MCP server](Technical/MCP.md), you:

- Add trusted sources to the firewall to control who can connect. See [Manage trusted sources](Howto/Firewall.md).
- Create databases and database users. See [Manage databases](Howto/Database-Db-management.md) and [Manage database users](Howto/Database-User-management.md).
- View the metrics of each node and the query statistics of the datastore.
- Adjust the backup schedule and the retention period. See [Back up and restore a datastore](Howto/Restore-backup.md).
- Set the maintenance window. See [Change datastore settings](Howto/Datastore-settings.md).
- Change database parameters with a [parameter group](Howto/Parameter-group.md).
- Scale the datastore. See [Scale a datastore](Howto/Scale-a-Datastore.md):
    - Horizontally: add or remove nodes.
    - Vertically: change the instance size.
    - Storage: increase the volume size.

The main responsibility of CCX is to keep your datastore running at all times. CCX does not access your data or control how you use the databases in your datastore.

## What CCX does not do

To keep the datastore stable and secure, CCX does not:

- Give SSH or other access to the underlying VMs.
- Give superuser access to the database.
- Allow settings that are not suitable for production use.
- Allow the installation of untrusted extensions or code.

## Special requirements

If you need something outside these limits, for example:

- a temporary change to the configuration
- an extension or a database version that CCX does not offer

contact the support of your CCX provider. They work with you to find a solution.
