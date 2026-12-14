
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [attendance, setAttendance] = useState([]);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const loadAttendance = async () => {
    try {
      const response = await fetch(`https://attendance-portal-2-nxjw.onrender.com/api/attendence");
      const data = await response.json();
      setAttendance(data);
    } catch {
      setMessage("Cannot connect to backend server.");
    }
  };

  useEffect(() => {
    loadAttendance();
  }, []);

  const checkIn = async () => {
    if (!name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    try {
      const response = await fetch(
        "https://attendance-portal-2-nxjw.onrender.com/api/attendance",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        }
      );

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        setName("");
        loadAttendance();
      }
    } catch {
      setMessage("Backend connection failed.");
    }
  };

  const deleteAttendance = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this record?"
    );

    if (!confirmDelete) return;

    try {
      console.log("Delete button clicked, ID:", id);
      const response = await fetch(
        `https://attendance-portal-2-nxjw.onrender.com/api/attendance/${id}`,
        { method: "DELETE" }
      );

      const data = await response.json();
      setMessage(data.message);

      if (response.ok) {
        loadAttendance();
      }
    } catch(error){
      setMessage("Delete Error: " + error.message);
    }
  };

  return (
    <div className="app">
      <header>
        <h1>Attendance Portal</h1>
        <p>Daily Attendance Management System</p>
      </header>

      <main>
        <section className="card">
          <h2>Daily Check-in</h2>

          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <button onClick={checkIn}>Check In</button>

          {message && <p>{message}</p>}
        </section>

        <section className="card">
          <h2>Attendance History</h2>
          <h3>Total Records: {attendance.length}</h3>

          {attendance.length === 0 ? (
            <p>No attendance records found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>{item.date}</td>
                    <td>{item.time}</td>
                    <td>{item.status}</td>
                    <td>
                      <button
                        onClick={() => deleteAttendance(item.id)}
                        style={{ background: "#dc2626" }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
