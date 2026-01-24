const { Pool } = require('pg');

// 🔴 PASTE YOUR RENDER EXTERNAL DATABASE URL HERE
const connectionString = "postgresql://ciphersqldb_user:zXeHciP6qIGZUXwjL0N5Z2rX0JAP6kSL@dpg-d5p1oif5c7fs73aqlg9g-a.singapore-postgres.render.com/ciphersqldb"

const pool = new Pool({
  connectionString: connectionString,
  ssl: { rejectUnauthorized: false }
});

const seedDatabase = async () => {
  try {
    console.log("🚀 Connecting to Cloud Database...");

    // 1. CLEANUP (Optional: Remove old tables to start fresh)
    await pool.query(`DROP TABLE IF EXISTS assignments, users, employees, customers, orders CASCADE;`);
    console.log("🧹 Old tables cleaned up.");

    // 2. CREATE SYSTEM TABLES
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL
      );

      CREATE TABLE IF NOT EXISTS assignments (
        _id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        question TEXT NOT NULL,
        "sampleTables" JSONB,
        "expectedOutput" JSONB,
        "createdAt" TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log("✅ System Tables (Users, Assignments) Created.");

    // 3. CREATE SANDBOX TABLES (The tables students query against)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY,
        name TEXT,
        salary INTEGER,
        department TEXT
      );

      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        name TEXT
      );

      CREATE TABLE IF NOT EXISTS orders (
        id SERIAL PRIMARY KEY,
        customer_id INTEGER,
        amount REAL
      );
    `);
    console.log("✅ Sandbox Tables (Employees, Customers, Orders) Created.");

    // 4. POPULATE SANDBOX DATA
    await pool.query(`
      INSERT INTO employees (name, salary, department) VALUES
      ('Alice', 45000, 'HR'),
      ('Bob', 60000, 'Engineering'),
      ('Charlie', 75000, 'Engineering'),
      ('Diana', 48000, 'Sales'),
      ('Eve', 52000, 'Sales');

      INSERT INTO customers (name) VALUES ('Aman'), ('Saurabh');

      INSERT INTO orders (customer_id, amount) VALUES 
      (1, 1200.5), (1, 800.0), (2, 1500.0);
    `);
    console.log("✅ Sandbox Data Inserted.");

    // 5. INSERT ASSIGNMENTS (The Questions)
    // We use JSON.stringify to safely put the arrays into the database
    const assignmentsData = [
      {
        title: "Find High Salary Employees",
        description: "Easy",
        question: "List all employees earning more than 50,000",
        sampleTables: JSON.stringify([
          { tableName: "employees", columns: [{ columnName: "id", dataType: "INTEGER" }, { columnName: "name", dataType: "TEXT" }, { columnName: "salary", dataType: "INTEGER" }, { columnName: "department", dataType: "TEXT" }] }
        ])
      },
      {
        title: "Department-wise Employee Count",
        description: "Medium",
        question: "Find the number of employees in each department",
        sampleTables: JSON.stringify([
          { tableName: "employees", columns: [{ columnName: "id", dataType: "INTEGER" }, { columnName: "name", dataType: "TEXT" }, { columnName: "department", dataType: "TEXT" }] }
        ])
      },
      {
        title: "Total Order Value per Customer",
        description: "Medium",
        question: "Find total order value for each customer",
        sampleTables: JSON.stringify([
          { tableName: "customers", columns: [{ columnName: "id", dataType: "INTEGER" }, { columnName: "name", dataType: "TEXT" }] },
          { tableName: "orders", columns: [{ columnName: "id", dataType: "INTEGER" }, { columnName: "customer_id", dataType: "INTEGER" }, { columnName: "amount", dataType: "REAL" }] }
        ])
      },
      {
        title: "Highest Paid Employee",
        description: "Hard",
        question: "Find the employee(s) with the highest salary",
        sampleTables: JSON.stringify([
          { tableName: "employees", columns: [{ columnName: "id", dataType: "INTEGER" }, { columnName: "name", dataType: "TEXT" }, { columnName: "salary", dataType: "INTEGER" }] }
        ])
      }
    ];

    for (const job of assignmentsData) {
      await pool.query(
        `INSERT INTO assignments (title, description, question, "sampleTables") VALUES ($1, $2, $3, $4)`,
        [job.title, job.description, job.question, job.sampleTables]
      );
    }
    console.log("✅ Assignments Inserted.");

  } catch (err) {
    console.error("❌ Error seeding database:", err);
  } finally {
    await pool.end();
  }
};

seedDatabase();