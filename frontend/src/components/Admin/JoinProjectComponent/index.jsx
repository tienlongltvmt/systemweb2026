import * as React from 'react';
import {
    Box, Card,
    CardContent, Grid
} from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import DetailProjectComponent from '@components/Admin/JoinProjectComponent/DetailProject';
import useStyles from './styles';

function JoinProjectComponent(props) {
    const {dataListProjectTask, filter, pagination,
        handleChangeFilter} = props;
    const classes = useStyles();
    return (
        <PageComponent showAll isHiddenFlowY>
            <DetailProjectComponent {...props}/>
        </PageComponent>
    );
}
export default JoinProjectComponent;