import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

function Signup (){
    const [loginUsername, setLoginUsername]  = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [registerUsername, setRegisterUsername] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');
    const [registerErrorMessage, setRegisterErrorMessage] = useState('');
    const [loginErrorMessage, setLoginErrorMessage] = useState('');

    const navigate = useNavigate();

    async function processRegister(username: string, password: string){
        try {
            const result = await fetch (`${import.meta.env.VITE_API_URL}/auth/register`, {
                method: "POST",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password})
            });
            if (result.ok){
                const token = await result.json();
                navigate('/checklist', {state: {token}});
            }
            else{
                const resultText = await result.text();
                setRegisterErrorMessage(resultText);
            }
        }
        catch(err){
            console.log('Frontend Request Failed');
            console.log(err);
        }
    }

    async function processLogin (username: string, password: string) {
        try {
            const result = await fetch (`${import.meta.env.VITE_API_URL}/auth/login`, {
                method: "POST",
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({username, password})
            });
            if (result.ok){
                const token = await result.json()
                navigate('/checklist', {state: {token}});
            }
            else{
                const resultString = await result.text();
                setLoginErrorMessage(resultString);
            }
        }
        catch(err){
            console.log('Frontend Request Failed');
            console.log(err);
        }
    }

    return (
        <>
            <div> Register: </div>
            <input type = 'string' onChange = {(e) => {setRegisterUsername(e.target.value)}}/>
            <input type = 'string' onChange = {(e) => {setRegisterPassword(e.target.value)}}/>
            <button onClick = {() => processRegister(registerUsername, registerPassword)}> Register </button>
            <div> {registerErrorMessage}</div>
            <div> Login: </div>
            <input type = 'string' onChange = {(e) => {setLoginUsername(e.target.value)}}/>
            <input type = 'string' onChange = {(e) => {setLoginPassword(e.target.value)}}/>
            <button onClick = {() => processLogin(loginUsername, loginPassword)}> Login </button>
            <div>{loginErrorMessage}</div>
        </>
    );
}

export default Signup;