export function findRiskySeqScans(nodes, minRows = 10000) {
  return nodes
    .filter((n) => n.type === "Seq Scan" && n.actualRows > minRows)
    .map((n) => n.table);
}
