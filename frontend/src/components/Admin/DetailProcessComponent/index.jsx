import * as React from 'react';
import { Box, Collapse, Divider, Grid, LinearProgress, Typography } from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import ItemProcess from './itemProcess';
import useStyles from './styles';
import BreadcrumbComponent from './BreadcrumbComponent';
import ProcessDetailProject from '@helpers/ProcessDetailProject.jsx/index.jsx';
import iconArrowBottom from '@assets/icon/iconArrowBottom.svg';
import {dataTitleProcessSample} from './dataTitleProcessSample';
import iconRight from '@assets/icon/iconRight.svg';
import { dataSample } from './dataSample';
import clsx from 'clsx';
function DetailProcessComponent(props) {
    const {openDialogReview,handleCloseDialogReview, handleClickOpenDialogReview} = props;
    const classes = useStyles();
    const [showDetail, setShowDetail] = React.useState(true);
    const handleClickShow = () =>{
        setShowDetail(!showDetail);
    };
    return (
        <PageComponent showAll>
            <Box style={{fontSize: 18, fontWeight: 500}}>
                Dự án số 2
            </Box>
            <Box style={{marginTop: 16, marginBottom: 36}}>
                <BreadcrumbComponent/>
            </Box>
            <Box className={classes.boxProcess}>
                <Box style={{ width: '97%' }}>
                    <ProcessDetailProject
                        titleBox="Triển khai"
                        value={60}
                        dataItem={dataTitleProcessSample}
                    />

                </Box>
                <Box className={classes.boxRightProcess} onClick={handleClickShow}>
                      
                    <Box 
                        className={clsx(classes.imageArrowBottom, {
                            [classes.imageArrowBottomTitle]: showDetail,
                        })}
                    >
                        <img src={showDetail ? iconArrowBottom: iconRight} alt="" />
                    </Box>
                </Box>
            </Box>
            <Collapse in={showDetail} style={{ marginTop: 45}} timeout={800} >
                <Box  className={classes.paper}>
                    <Box className={classes.listBoxProcess}>
                        {
                            dataSample.map((item,index)=>(
                                <React.Fragment key={index}>
                                    <ItemProcess dataSample ={item}/>
                                </React.Fragment>
                            ))
                        }

                    </Box>
                </Box>
            </Collapse>
        </PageComponent>
    );
}
export default DetailProcessComponent;