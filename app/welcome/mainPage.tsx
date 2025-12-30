import { useEffect, useState, type JSX } from "react";
import { Client, ID, TablesDB, type Models } from "appwrite";
import { account } from "~/lib/appwrite";
import { useNavigate } from "react-router";

// Frontend task type
export interface TodoItem {
  id: string;
  title: string;
  completed: boolean;
  parentId?: string | null;
  isOpen?: boolean;
  children?: TodoItem[];
}

// Appwrite Row type
export interface Row extends Models.Row {
  title: string;
  completed: boolean;
  parentId?: string | null;
  subTasks: string[];
}

// Appwrite client
const client = new Client()
  .setEndpoint(import.meta.env.VITE_APPWRITE_ENDPOINT!)
  .setProject(import.meta.env.VITE_APPWRITE_PROJECT_ID!);

const tablesDB = new TablesDB(client);

export default function MainPage() {
   const navigate = useNavigate();
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
const [user, setUser] = useState<{ id: string; name?: string; email: string } | null>(null);
  const databaseId = import.meta.env.VITE_APPWRITE_DATABASE_ID!;
  const tableId = import.meta.env.VITE_APPWRITE_TABLE_ID!;

  // Fetch tasks from Appwrite
  useEffect(() => {
    async function fetchRows() {
      try {
        // ✅ Check if user is logged in
        await account.get();
         const currentUser = await account.get();
        setUser({ id: currentUser.$id, name: currentUser.name, email: currentUser.email });
        const response = await tablesDB.listRows<Row>({ databaseId, tableId });
        //console.log(response.rows)
        // Map Appwrite Rows → TodoItem
        const mapped: TodoItem[] = (response.rows || []).map(row => ({
          id: row.$id,
          title: row.title,
          completed: row.completed,
          parentId: row.parentId ?? null,
          isOpen: false,
          subTasks: row.subTasks ?? [],
          children: [],
        }));
        console.log(mapped)
        setTodos(buildTree(mapped));
      } catch (err) {
        console.error(err);
        setError("Failed to fetch tasks");
      } finally {
        setLoading(false);
      }
    }
    fetchRows();
  }, [databaseId, tableId]);

  const buildTree = (items: (TodoItem & { subTasks?: string[] })[]): TodoItem[] => {
    // Build a lookup map for quick ID → object resolution
    const itemMap: Record<string, TodoItem & { subTasks?: string[] }> = {};
    items.forEach(item => {
      itemMap[item.id] = { ...item, children: [] }; // start with empty children
    });

    // Resolve children recursively
    const resolveChildren = (item: TodoItem & { subTasks?: string[] }): TodoItem => ({
      ...item,
      children: (item.subTasks || [])
        .map(id => itemMap[id])
        .filter(Boolean)
        .map(child => resolveChildren(child)), // recursive
    });

    // Return only root items (no parent) or items not referenced as subtasks
    const roots = items.filter(item => !items.some(i => i.subTasks?.includes(item.id)));
    return roots.map(root => resolveChildren(root));
  };

  async function updateRowCompletion(taskId: string, completed: boolean) {
    try {
      await tablesDB.updateRow({
        databaseId,
        tableId,
        rowId: taskId,
        data: { completed }, // update only the completed field
      });
    } catch (err) {
      console.error("Failed to update task:", err);
    }
  }
  const toggleComplete = (id: string, items: TodoItem[] = todos): TodoItem[] =>
    items.map(item => {
      const updatedItem = {
        ...item,
        completed: item.id === id ? !item.completed : item.completed,
        children: item.children ? toggleComplete(id, item.children) : [],
      };

      // If this is the task we toggled, update Appwrite
      if (item.id === id) {
        updateRowCompletion(item.id, updatedItem.completed);
      }
      return updatedItem;
    });

  // Toggle open/close
  const toggleOpen = (id: string, items: TodoItem[] = todos): TodoItem[] =>
    items.map(item => ({
      ...item,
      isOpen: item.id === id ? !item.isOpen : item.isOpen,
      children: item.children ? toggleOpen(id, item.children) : [],
    }));

const addSubtask = async (parentId: string, title: string) => {
  try {
    // 1️⃣ Create subtask in Appwrite
    const created = await tablesDB.createRow<Row>({
      databaseId,
      tableId,
      rowId: ID.unique(),
      data: {
        title,
        completed: false,
        subTasks: [],
      },
    });

    const newChild: TodoItem = {
      id: created.$id,
      title: created.title,
      completed: created.completed,
      parentId,
      isOpen: false,
      children: [],
    };

    // 2️⃣ Fetch parent row to get current subTasks
    const parentRow = await tablesDB.getRow<Row>({
      databaseId,
      tableId,
      rowId: parentId,
    });

    // 3️⃣ Update parent's subTasks in Appwrite
    await tablesDB.updateRow({
      databaseId,
      tableId,
      rowId: parentId,
      data: {
        subTasks: [...(parentRow.subTasks ?? []), created.$id],
      },
    });

    // 4️⃣ Update frontend tree
    const updateTree = (items: TodoItem[]): TodoItem[] =>
      items.map(item => {
        if (item.id === parentId) {
          return {
            ...item,
            isOpen: true,
            children: [...(item.children ?? []), newChild],
          };
        }
        return {
          ...item,
          children: updateTree(item.children ?? []),
        };
      });

    setTodos(prev => updateTree(prev));
  } catch (err) {
    console.error("Failed to add subtask:", err);
    alert("Failed to add subtask");
  }
};



const addTask = async () => {
  const title = prompt("Task title?");
  if (!title) return;

  try {
    // Create a new row in Appwrite
    const created = await tablesDB.createRow({
      databaseId,         // string
      tableId,            // string,
      rowId: ID.unique(), // unique ID
      data: {             // your task data
        title,
        completed: false,
        subTasks: [],    // initially empty
      },
    });

    // Map response to TodoItem
    const newTask: TodoItem = {
      id: created.$id,                   // use Appwrite ID
      title: created.title,
      completed: created.completed,
      parentId: created.parentId ?? null,
      isOpen: false,
      children: [],
    };

    // Add to state
    setTodos(prev => [...prev, newTask]);
  } catch (err) {
    console.error("Failed to create task:", err);
    alert("Failed to add task.");
  }
};


const collectIds = (item: TodoItem): string[] => {
  return [
    item.id,
    ...(item.children?.flatMap(child => collectIds(child)) ?? []),
  ];
};

const deleteTask = async (id: string) => {
  try {
    // 1️⃣ Find the task in frontend tree
    const findTask = (items: TodoItem[]): TodoItem | null => {
      for (const item of items) {
        if (item.id === id) return item;
        const found = findTask(item.children ?? []);
        if (found) return found;
      }
      return null;
    };

    const task = findTask(todos);
    if (!task) return;

    // 2️⃣ Collect task + all descendant IDs
    const idsToDelete = collectIds(task);

    // 3️⃣ Remove task reference from parent.subTasks
    if (task.parentId) {
      const parentRow = await tablesDB.getRow<Row>({
        databaseId,
        tableId,
        rowId: task.parentId,
      });

      await tablesDB.updateRow({
        databaseId,
        tableId,
        rowId: task.parentId,
        data: {
          subTasks: parentRow.subTasks.filter(id => id !== task.id),
        },
      });
    }

    // 4️⃣ Delete all rows in Appwrite (children first or parallel)
    await Promise.all(
      idsToDelete.map(rowId =>
        tablesDB.deleteRow({
          databaseId,
          tableId,
          rowId,
        })
      )
    );

    // 5️⃣ Update frontend tree
    const removeFromTree = (items: TodoItem[]): TodoItem[] =>
      items
        .filter(item => item.id !== id)
        .map(item => ({
          ...item,
          children: removeFromTree(item.children ?? []),
        }));

    setTodos(prev => removeFromTree(prev));
  } catch (err) {
    console.error("Failed to delete task:", err);
    alert("Failed to delete task");
  }
};


const editTask = async (id: string) => {
  const title = prompt("New title?");
  if (!title) return;

  try {
    // 1️⃣ Update Appwrite row
    await tablesDB.updateRow({
      databaseId,
      tableId,
      rowId: id,
      data: { title },
    });

    // 2️⃣ Update frontend tree
    const updateTree = (items: TodoItem[]): TodoItem[] =>
      items.map(item => {
        if (item.id === id) {
          return { ...item, title };
        }
        return {
          ...item,
          children: updateTree(item.children ?? []),
        };
      });

    setTodos(prev => updateTree(prev));
  } catch (err) {
    console.error("Failed to edit task:", err);
    alert("Failed to update task");
  }
};


  // Recursive render
  const renderRows = (items: TodoItem[], level = 0): JSX.Element[] =>
    items.flatMap(item => [
      <tr key={item.id} className="border-b">
        <td className="py-2">
          <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 1.5}rem` }}>
            {item.children && item.children.length > 0 && (
              <button onClick={() => setTodos(toggleOpen(item.id))} className="text-gray-500">
                {item.isOpen ? "▼" : "▶"}
              </button>
            )}
            <input
              type="checkbox"
              checked={item.completed}
              onChange={() => setTodos(toggleComplete(item.id))}
              className="w-4 h-4"
            />
            <span className={item.completed ? "line-through text-gray-400" : "text-gray-800"}>
              {item.title}
            </span>
          </div>
        </td>
        <td className="py-2">
          <button className="text-blue-500 mr-2" onClick={() => {
            const title = prompt("Subtask title?");
            if (title) addSubtask(item.id, title);
          }}>+Subtask</button>
          <button className="text-yellow-500 mr-2" onClick={() => editTask(item.id)}>Edit</button>
          <button className="text-red-500" onClick={() => deleteTask(item.id)}>Delete</button>
        </td>
      </tr>,
      item.isOpen && item.children ? renderRows(item.children, level + 1) : null,
    ] as JSX.Element[]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>{error}</div>;
  // Logout function
const logout = async () => {
    try {
      await account.deleteSession("current"); // deletes the current session
      setUser(null); // clear frontend state
      alert("Logged out successfully!");
      navigate("/signup"); // redirect to signup page
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };
  return (
    <div className="p-6 max-w-3xl mx-auto bg-gray-50 rounded shadow">
       <div>
      {user ? (
        <header className="flex justify-between items-center mb-4">
          <h2>Welcome, {user.name || user.email}</h2>
          <button
            onClick={logout}
            className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Logout
          </button>
        </header>
      ) : (
        <h2>Please log in</h2>
      )}

      {/* Render your todos here */}
      {/* Example: <TodoList todos={todos} /> */}
    </div>
  
      <h1 className="text-2xl font-bold mb-4">{}</h1>
            <h1 className="text-2xl font-bold mb-4">Recursive To-Do List</h1>
      <button className="mb-4 px-4 py-2 bg-green-500 text-white rounded" onClick={addTask}>
        + Task
      </button>
      <table className="w-full table-auto border-collapse bg-white rounded">
        <thead>
          <tr className="bg-gray-100 border-b">
            <th className="text-left py-2 pl-2">Task</th>
            <th className="text-left py-2">Actions</th>
          </tr>
        </thead>
        <tbody>{renderRows(todos)}</tbody>
      </table>
    </div>
  );
}
