import { useState, useEffect } from 'react';
import './App.css';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
ModuleRegistry.registerModules([AllCommunityModule]);
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-material.css';

const FIREBASE_URL = 'https://bookstore-c647b-default-rtdb.europe-west1.firebasedatabase.app/books';

function App() {
  const [books, setBooks] = useState([]);
  const [book, setBook] = useState({ title: '', author: '', year: '' });

  const columnDefs = [
    { field: 'title', sortable: true, filter: true },
    { field: 'author', sortable: true, filter: true },
    { field: 'year', sortable: true, filter: true },
    {
      headerName: '',
      field: 'id',
      width: 90,
      cellRenderer: params =>
        <IconButton onClick={() => deleteBook(params.value)} size="small" color="error">
          <DeleteIcon />
        </IconButton>
    }
  ];

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = () => {
    fetch(`${FIREBASE_URL}/.json`)
      .then(response => response.json())
      .then(data => {
        if (data) {
          const keys = Object.keys(data);
          const booksWithIds = Object.values(data).map((item, index) =>
            Object.defineProperty(item, 'id', { value: keys[index] })
          );
          setBooks(booksWithIds);
        } else {
          setBooks([]);
        }
      })
      .catch(err => console.error(err));
  };

  const inputChanged = (event) => {
    setBook({ ...book, [event.target.name]: event.target.value });
  };

  const addBook = () => {
    fetch(`${FIREBASE_URL}/.json`, {
      method: 'POST',
      body: JSON.stringify(book)
    })
      .then(() => {
        fetchBooks();
        setBook({ title: '', author: '', year: '' });
      })
      .catch(err => console.error(err));
  };

  const deleteBook = (id) => {
    fetch(`${FIREBASE_URL}/${id}.json`, {
      method: 'DELETE'
    })
      .then(() => fetchBooks())
      .catch(err => console.error(err));
  };

  return (
    <>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6">Bookstore</Typography>
        </Toolbar>
      </AppBar>
      <Stack direction="row" spacing={2} mt={2} mb={2} justifyContent="center" alignItems="center">
        <TextField variant="standard" label="Title" name="title" value={book.title} onChange={inputChanged} />
        <TextField variant="standard" label="Author" name="author" value={book.author} onChange={inputChanged} />
        <TextField variant="standard" label="Year" name="year" value={book.year} onChange={inputChanged} />
        <Button variant="outlined" onClick={addBook}>Add</Button>
      </Stack>
      <div className="ag-theme-material" style={{ height: 400, width: 700, margin: '0 auto' }}>
        <AgGridReact rowData={books} columnDefs={columnDefs} />
      </div>
    </>
  );
}

export default App;