import * as React from 'react';
import DetailProcessComponent from '@components/Admin/DetailProcessComponent';
function DetailProcess(params) {
    const onClickSave = (event) => {
        // todo
    };
    return(
        <DetailProcessComponent onClickSave={onClickSave}/>
    );
}
export default DetailProcess;