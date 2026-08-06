function Section({ title, items = [], emptyText, renderItem }) {
  return (
    <section style={styles.section}>
      <h3 style={styles.sectionTitle}>
        {title} <span style={styles.count}>{items.length}</span>
      </h3>
      {items.length === 0 ? (
        <p style={styles.muted}>{emptyText}</p>
      ) : (
        <ul style={styles.list}>{items.slice(0, 5).map(renderItem)}</ul>
      )}
    </section>
  )
}

export default function Dashboard({
  todayTasks = [],
  overdueTasks = [],
  staleContacts = [],
  importantMemories = [],
  openCommitments = [],
  aiSummary,
}) {
  return (
    <div style={styles.card}>
      <h2>Executive Dashboard</h2>
      <p style={styles.summary}>
        {aiSummary || 'A quick view of tasks, contacts, commitments, and key memories.'}
      </p>

      <div style={styles.grid}>
        <Section
          title="Today"
          items={todayTasks}
          emptyText="No tasks due today."
          renderItem={(task) => (
            <li key={task.id} style={styles.item}>
              {task.task} <span style={styles.muted}>— {task.person?.name || 'Unknown person'}</span>
            </li>
          )}
        />
        <Section
          title="Overdue"
          items={overdueTasks}
          emptyText="No overdue tasks."
          renderItem={(task) => (
            <li key={task.id} style={styles.item}>
              {task.task} <span style={styles.muted}>— {task.person?.name || 'Unknown person'}</span>
            </li>
          )}
        />
        <Section
          title="Stale Contacts"
          items={staleContacts}
          emptyText="No stale contacts."
          renderItem={(person) => (
            <li key={person.id} style={styles.item}>
              {person.name} <span style={styles.muted}>— last contact {person.last_contact || 'not recorded'}</span>
            </li>
          )}
        />
        <Section
          title="Important Memories"
          items={importantMemories}
          emptyText="No important memories."
          renderItem={(memory) => (
            <li key={memory.id} style={styles.item}>
              {memory.memory} <span style={styles.muted}>— {memory.person?.name || 'Unknown person'}</span>
            </li>
          )}
        />
        <Section
          title="Open Commitments"
          items={openCommitments}
          emptyText="No open commitments."
          renderItem={(task) => (
            <li key={task.id} style={styles.item}>
              {task.task} <span style={styles.muted}>— {task.person?.name || 'Unknown person'}</span>
            </li>
          )}
        />
      </div>
    </div>
  )
}

const styles = {
  card: {
    border: '1px solid #2e303a',
    borderRadius: 10,
    padding: 20,
    marginBottom: 30,
    textAlign: 'left',
  },
  summary: {
    color: '#9ca3af',
    marginBottom: 20,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: 15,
  },
  section: {
    border: '1px solid #2e303a',
    borderRadius: 10,
    padding: 15,
  },
  sectionTitle: {
    margin: '0 0 10px',
    color: '#f3f4f6',
  },
  count: {
    color: '#c084fc',
  },
  list: {
    paddingLeft: 18,
    margin: 0,
  },
  item: {
    marginBottom: 8,
  },
  muted: {
    color: '#9ca3af',
  },
}
