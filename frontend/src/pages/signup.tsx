import {useState} from 'react';
import {useNavigate} from 'react-router-dom';

function Signup (){
    const [loginUsername, setLoginUsername]  = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [registerUsername, setRegisterUsername] = useState('');
    const [registerPassword, setRegisterPassword] = useState('');

    function processRegister(username, password){
                            
    }

    function processLogin (username, password) {

    }

    return (
        <>
            <div> Register: </div>
            <input type = 'string' onChange = {(e) => {setRegisterUsername(e.target.value)}}/>
            <input type = 'string' onChange = {(e) => {setRegisterPassword(e.target.value)}}/>
            <button onClick = {() => processRegister(registerUsername, registerPassword)}> Register </button>
            <div> Login: </div>
            <input type = 'string' onChange = {(e) => {setLoginUsername(e.target.value)}}/>
            <input type = 'string' onChange = {(e) => {setLoginPassword(e.target.value)}}/>
            <button onClick = {() => processLogin(loginUsername, loginPassword)}> Login </button>
            <div>{loginUsername}</div>
        </>
    );
}

export default Signup;