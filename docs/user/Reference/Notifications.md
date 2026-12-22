# Notifications

CCX sends email notifications about events on a datastore to the recipients configured for that datastore.

Set the recipients in either place:

- When you create the datastore: expand **Advanced Settings**, then fill in **Notification Recipients** under **Email Notifications**.
- On an existing datastore: go to the **Settings** tab, then **General**, then **Notifications**. See [Datastore settings](../Howto/Datastore-settings.md).

Separate multiple addresses with a semicolon (`;`). Remove all addresses to turn off notifications for the datastore.

:::note

CCX can only send email if your CCX provider has configured an outgoing mail server. If you receive no notifications, ask your provider.

:::

## Notification types

| Notification | Sent when | What to do |
| --- | --- | --- |
| Disk space alert | Disk usage on a node goes above 85%. | Free up space, or increase the storage size. See [Scale a datastore](../Howto/Scale-a-Datastore.md). |
| Storage auto-scaling | Disk usage goes above the auto-scaling threshold and CCX is about to increase the storage size. Internally this event is named `HostAutoScaleDiskSpaceReached`. | Nothing. A second notification follows when the resize is done. |
| Storage resized | CCX has increased the storage size, for example from 80 GB to 96 GB. | Nothing. |
| Datastore upgrade | CCX is upgrading the datastore, for example in its maintenance window. | Nothing. |
| Job notification | An important job starts on the datastore, such as a backup. | Nothing, unless you did not expect the job. |

Automatic storage scaling is turned on by default. It increases the storage by 20% when the used space exceeds 75%. You can turn it off on the **Settings** tab. See [Datastore settings](../Howto/Datastore-settings.md).

:::warning

A datastore becomes read-only when 90% or more of its disk space is used. Act on a disk space alert before usage reaches that level.

:::
