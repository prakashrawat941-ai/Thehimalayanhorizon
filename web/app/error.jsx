'use client';
import {useEffect,useState} from 'react';
export default function Error({ reset }) {
    const [hi,setHi]=useState(false);
    useEffect(()=>{setHi(document.documentElement.lang==='hi')},[]);
    return (<div className="page narrow">
      <div className="error-box" role="alert">
        <strong>{hi?'कुछ गड़बड़ हुई':'Something went wrong'}</strong>
        <p>{hi?'कृपया फिर कोशिश करें।':'Please try again.'}</p>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>{hi?'फिर कोशिश करें':'Try again'}</button>
      </div>
    </div>);
}
