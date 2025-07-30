import React from 'react';
import useStyles from './styles';
import { Box,Grid,Zoom, Typography ,Tooltip, Collapse, Divider} from '@material-ui/core';
import { colors } from '@constants/colors';
import PerCentBarCustom from '@helpers/PercentBar';
export default function ItemWork(props) {
    const classes = useStyles();
    const { } = props;
    const {innerWidth} = window;
    const [showDetail, setShowDetail] = React.useState(false);
    const handleClickShow = () =>{
        setShowDetail(!showDetail);
    };
    const data = [
        {
            name: 'Hoàn thành: 20',
            value: 20 ,
            fill: '#16C06F' 
        },
        {
            name: 'Chưa hoàn thành: 30', 
            value: 30 ,
            fill: '#F5F5F5' ,
        },
    ];
    return (
            <Box className={classes.boxProcess}>
                <Grid container>
                    <Grid xs={6} md={6} container direction="column" justifyContent="center">
                        <Box display='flex' flexDirection='row' justifyContent='space-between'>
                            <Grid xs={12} md={12} item container>
                                <Grid xs={12} md={7} item>
                                    <Box display='flex' flexDirection='column' justifyContent='space-between' height={'100%'} >
                                        <Typography className={classes.subTitle}>hallo</Typography>
                                        <PercentBarComponent
                                            barStyle={{
                                                height: 5, colorBar: colors?.darkGray,
                                                colorBackground: colors?.smokeWhite
                                            }}
                                            percent={process || 0}/>
                                        <Box className={classes?.boxAlignCenRow}
                                        >
                                            <Tooltip
                                                title={'Số lượng dự án con'}
                                                arrow
                                                placement='top-start'
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxTree}>
                                                    <img className={classes?.iconsTree}
                                                        src={icons?.treeIcon}/>
                                                    <Typography className={classes?.txtTree}>
                                                        {count_sub_request||'0'}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                            <Tooltip
                                                title={'Số request con'}
                                                arrow
                                                placement='top-start'
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxTree}>
                                                    <img className={classes?.iconsTree}
                                                        src={pieceIcon}/>
                                                    <Typography className={classes?.txtTree}>
                                                        {count_original_sub_request||'0'}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>
                    <Grid xs={6} md={6} container>
                        <Grid xs={12} md={5} containerdirection="row">
                            <Box display='flex' flexDirection='row'>
                                <ResponsiveContainer width='40%' display='flex'>
                                    <ShapeOnlyNumber 
                                        dataChart={data}
                                        total={count_original_sub_request|| 0}
                                    />
                                </ResponsiveContainer>
                                <Box display='flex' flexDirection='column' justifyContent='center' alignItems='flex-start'>
                                    <Typography className={classes?.txtUsername}>Hoàn thành: 20</Typography> 
                                    <Typography className={classes?.txtUsername}>Chưa hoàn thành: 30</Typography> 
                                </Box>
                            </Box>
                        </Grid>
                        <Grid xs={12} md={7} container direction="row">
                            <Box display='flex' flexDirection='row' justifyContent='space-around' >
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quá hạn</Box>
                                    <Box className={classes.workCount} style={{color: '#FF0000'}}>{count_sub_over_due}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Khẩn</Box>
                                    <Box className={classes.workCount} style={{color: '#4A90E2'}}>{count_sub_urgency}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#007FFF'}}>{count_sub_impact}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Rất quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#8A8A8A'}}>{count_sub_extremely_impact}</Box>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Grid>
            </Box>
    );
};