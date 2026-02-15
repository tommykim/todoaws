import React from "react";

function box(props)  {
    return(
        <div className='box'>
                 {props.num} {props.name}
                <button onClick={() => alert('happy new year!!!')}>클릭!</button>
        </div>

    )
}
export  default box