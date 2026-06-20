import {useLocation, useNavigate} from 'react-router-dom';
import{useEffect, useState} from 'react';

interface checklist_item {
    id: string;
    task_name: string;
    user_id: string;
    completed: boolean;
    position: number;
}

function Checklist (){
    const location = useLocation();
    const navigate = useNavigate();
    const token = location?.state?.token || "badToken";
    const [validToken, setValidToken] = useState(true);
    const [user_id, setUser_id] = useState("");
    const [username, setUsername] = useState("");
    const [createdAt, setCreatedAt] = useState("");
    const [newTaskName, setNewTaskName] = useState("");
    const [checklist, setChecklist] = useState<checklist_item[]>([]);
    const [errorMessage, setErrorMessage] = useState("");

    useEffect(()=>{
        async function verifyJWT (){
            try {
                const response = await fetch(`${import.meta.env.VITE_API_URL}/auth/verifyToken`, {
                    method: 'POST',
                    headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
                    body: JSON.stringify({token})
                });
                if (response.ok){
                    setValidToken(true);
                    const payload = await response.json();
                    setUser_id(payload.user_id);
                }
                else{
                    setValidToken(false);
                }
            }
            catch (err){
                console.log(err);
            }

        }  
        verifyJWT();    
    }, [])

    useEffect(()=> {
        async function fetchUserData (){
            try {
                if (user_id === ""){
                    return;
                }
                const response = await fetch(`${import.meta.env.VITE_API_URL}/users/${user_id}`, {
                    method: 'GET',
                    headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
                });
                if (!response.ok){
                    return;
                }
                const userData = await response.json();
                console.log(userData);
                setUsername(userData.username);
                setCreatedAt(userData.created_at);
                
            }
            catch(err){
                console.log(err);
            }
        }
        fetchUserData();
    }, [user_id]);

    useEffect (() => {
        fetchChecklistItems();
    }, [user_id])

    async function fetchChecklistItems (){
        try{
            if (user_id == ""){
                return;
            }
            const response = await fetch(`${import.meta.env.VITE_API_URL}/checklist/${user_id}`,{
                method: 'GET',
                headers: {Authorization: `Bearer ${token}`}
            });
            if (!response.ok){
                return;
            }
            const fetchedChecklist: checklist_item[]= await response.json();
            setChecklist(fetchedChecklist);
        }
        catch(err){
            console.log(err);
        }
    }
    
   async function addChecklistItem(){
        try{
            const response = await fetch (`${import.meta.env.VITE_API_URL}/checklist/${user_id}/add`,{
                method:"POST",
                headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
                body: JSON.stringify({task_name: newTaskName, position: checklist.length})
            });
            
            if (!response.ok){
                const err = await response.text()
                console.log(err);
                setErrorMessage("Failed to add item");
            }
            else{
                setErrorMessage(`Successfully added ${newTaskName}`);
                fetchChecklistItems();
            }
        }
        catch(err){
            console.log(err)
        }
   }

   async function deleteChecklistItem(checklist_id: string){
        try{
            const response = await fetch (`${import.meta.env.VITE_API_URL}/checklist/${checklist_id}/delete`,{
                method:"POST",
                headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
            });
            
            if (!response.ok){
                setErrorMessage("Failed to delete item");
            }
            else{
                setErrorMessage(`Task Successsfully deleted`);
                fetchChecklistItems();
            }
        }
        catch(err){
            console.log(err)
        }
   }

   async function toggleChecklistItem(checklist_id: string){
        try{
            const response = await fetch (`${import.meta.env.VITE_API_URL}/checklist/${checklist_id}/toggle`,{
                method:"POST",
                headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
            });
            
            if (!response.ok){
                setErrorMessage("Failed to toggle item");
            }
            else{
                setErrorMessage(`Task Successfully toggled`);
                fetchChecklistItems();
            }
        }
        catch(err){
            console.log(err)
        }
   }

    if(!validToken){
        return (
            <>
                <div>Your token does not work</div>
                <button onClick = {() => navigate('/')}>Login page</button>
            </>
        )
    }


    return (
        <>
            <div>
                <div>Username: {username}</div>
                <div>Accounted Created {createdAt}</div>
                <div>Checklist:</div>
                <input onChange = {(e) => {setNewTaskName(e.target.value)}} />
                <button onClick = {() => addChecklistItem()}>Add Item</button>
                <div>{errorMessage}</div>
                <ul>
                    {checklist.map((item) => {
                        if (item.completed){
                            return (
                                <>
                                    <li key = {item.id} onClick = {() => toggleChecklistItem(item.id)}> {item.task_name}             Completed </li>
                                    <button onClick = {() => deleteChecklistItem(item.id)}>Delete </button>
                                </>
                            )
                        }
                        else{
                            return (
                                <>
                                    <li key = {item.id} onClick = {() => toggleChecklistItem(item.id)}> {item.task_name}             To Do </li>
                                    <button onClick = {() => deleteChecklistItem(item.id)}>Delete </button>
                                </>
                            )
                        }
                    })}
                </ul>
                <button onClick = {() => navigate('/')}>Sign out</button>
            </div>
        </>
    );
}

export default Checklist;
