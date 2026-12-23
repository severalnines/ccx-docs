# Manage trusted sources

Only trusted sources can connect to a datastore. A trusted source is an IP address or a CIDR range. For each trusted source, CCX opens the database port and the ports of the metrics exporters, so that you can connect to the database and scrape its metrics from that source.

## Prerequisites

- A datastore in the **Available** state.
- The IP addresses or CIDR ranges of your clients. The **Firewall** tab shows the address you connect from as **Your IP**.

## Create a trusted source

1. Open the datastore and go to the **Firewall** tab.
2. Click **Create trusted sources**.
3. In **Sources**, type a public IP address or CIDR range and press Enter. Repeat for each source you want to add. You can also paste several sources at once, separated by commas or semicolons. An address without a mask gets `/32`. To add the address you are connecting from, select **Your IP** in the list.
4. Optional: in **Description**, enter a name for the source, for example `Office`.
5. Click **Create**.

The source appears in the table on the **Firewall** tab, and clients from that source can connect.

:::note

Enter the public address that your clients connect from. Private addresses such as `10.0.0.0/8` or `192.168.0.0/16` do not work for a datastore with the **Public** network type. To reach a datastore from a private network, deploy it with the **Private** network type in a VPC. See [Deploy a datastore](Deploy-a-Datastore.md).

Some special-purpose ranges, such as loopback (`127.0.0.0/8`), link-local (`169.254.0.0/16`), multicast and the documentation ranges used in the examples in these pages (for example `203.0.113.0/24`), are rejected with the message "Cannot use reserved IP ranges".

:::

## List trusted sources and their ports

1. Go to the **Firewall** tab.
2. Look at the table. It shows the **Source**, the **Description** and the **Actions** of each trusted source.
3. Click the arrow next to a source to see its open ports. Each port has a **Port number** and a **Port name**:
    - `service`: the port of the database, for example `5432` for PostgreSQL.
    - `node_exporter`: the port of the operating system metrics, `9100`.
    - The database exporter, for example `postgres_exporter` on `9187` for PostgreSQL. The other databases use `mysqld_exporter`, `mssql_exporter` or `redis_exporter`.

![Firewall tab with an expanded trusted source and its ports](../images/listfirewall.png)

To read the metrics over TLS, see [Scrape datastore metrics with Prometheus](TLS-for-Metrics.md).

## Delete a trusted source or a port

- To delete a trusted source and all its ports, click the delete icon in the row of the source, then click **OK**.
- To close one port for a source, expand the source and click the delete icon in the row of the port. The other ports stay open.

## Related

- [Manage database users](Database-User-management.md)
- [Scrape datastore metrics with Prometheus](TLS-for-Metrics.md)
