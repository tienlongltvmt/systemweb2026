import React from 'react';
import {colors} from '@constants/colors';
import {icons} from '@assets';

const IframeDirectComponent =(props)=>{
    const {rid} = props;
    return (
        <iframe 
            allow="*"
            className="rc-iframe"
            id={rid}
            key={rid}
            style={{
                width:'100%',height:'95%',overFlowX:'scroll',
                borderWidth:0.5,borderTopWidth:0,borderColor:colors?.lightWhite,
                borderStyle:'solid'}}
            // frameBorder='1px'
            src={`${process.env.URL_CHAT_API}/direct/${rid}?layout=embedded`}
            >
        </iframe>
    );
};
export default React.memo(IframeDirectComponent);