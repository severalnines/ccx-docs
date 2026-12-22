# Change datastore settings

The **Settings** tab of a datastore has two subtabs:

- **General**: the datastore name, the maintenance window, auto scaling of storage, notification recipients, and downloads of the database credentials and CA certificate.
- **DB Parameters**: the parameter group of the datastore and the current values of its database parameters.

## Prerequisites

- A datastore in the **Available** state.

## Rename the datastore

The datastore name identifies the datastore in the CCX UI. It does not change the connection hostnames.

1. Open the datastore and go to the **Settings** tab, then **General**.
2. Under **Datastore name**, enter the new name in **Name**.
3. Press Enter, or click outside the field. CCX saves the new name. There is no **Save** button.

The new name appears in the breadcrumb at the top of the page and in the datastore list.

![Datastore name field on the General subtab](../images/change_name.png)

## Set the maintenance window

CCX applies operating system and database updates in the maintenance window. See [Upgrades and lifecycle management](Upgrade-Lifecycle-mgmt.md).

1. Go to the **Settings** tab, then **General**.
2. Under **Maintenance**, select the **Day of the week**.
3. Select the **Starting time**. The time is in UTC.

If there is no pending update, **Maintenance** shows **Your system is up to date**.

## Turn on auto scaling of storage

Available from CCX 1.50.

With auto scaling on, CCX grows the storage of the datastore by 20% when the used space exceeds 75%. Without it, a datastore becomes read-only when a disk is 90% full.

1. Go to the **Settings** tab, then **General**.
2. Under **Auto scaling storage size**, turn the toggle on.

CCX sends an email to the notification recipients when it resizes the storage. To grow the storage manually, see [Scale a datastore](Scale-a-Datastore.md#scale-storage).

## Change notification recipients

Available from CCX 1.50.

CCX sends email notifications for events on the datastore, for example when it upgrades the datastore or resizes the storage. See [Notifications](../Reference/Notifications.md) for the list.

1. Go to the **Settings** tab, then **General**.
2. Under **Notifications**, enter the email addresses of the recipients. Separate the addresses with a semicolon (`;`).
3. To stop the notifications, remove all addresses.

You can also set the recipients when you deploy the datastore, under **Advanced Settings**.

## Download the credentials and the CA certificate

Available from CCX 1.49.

The **Authentication** section has two downloads:

- **Credentials**: the database credentials of the datastore.
- **CA Certificate**: the certificate of the certificate authority that signed the server certificates of the datastore. Use it in your clients to verify the server, for example with `sslmode=verify-full` on PostgreSQL.

1. Go to the **Settings** tab, then **General**.
2. Under **Authentication**, click **Download** next to **Credentials** or **CA Certificate**.

![Authentication section with the CA Certificate download](../images/download_ca.png)

Store the credentials in a safe place. Anyone with the credentials and network access from a [trusted source](Firewall.md) can connect to the database.

## Change database parameters

Database parameters are set with a parameter group. A datastore uses at most one parameter group.

1. Go to the **Settings** tab, then **DB Parameters**.
2. If the datastore has no parameter group, the subtab says so and shows the current parameter values. Click **Create a group** to create one.
3. To create, assign and edit parameter groups, follow [Parameter groups](Parameter-group.md).

Some parameters take effect only after a node restarts. See [Reboot a node](Reboot-a-node.md).

## Related

- [Parameter groups](Parameter-group.md)
- [Notifications](../Reference/Notifications.md)
- [Upgrades and lifecycle management](Upgrade-Lifecycle-mgmt.md)
