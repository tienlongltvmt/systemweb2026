import * as React from 'react';
import {useEffect,useState} from 'react';
import { MenuItem, Popover, Typography } from '@material-ui/core';
import clsx from 'clsx';
import useStyles from './styles';
import quality from '@assets/icon/quality.svg';
import edit2 from '@assets/icon/edit 2.svg';
import edit3 from '@assets/icon/edit 3.svg';

function ProcessTextInside(props) {
    const {
        attitudeValue,qualityValue,processValue
    } = props;
    const classes = useStyles();
    return (
        <div className={classes.processContainer}>
            <div className={classes.boxProcess}>
                <img className={classes?.iconLeft} src={quality}/>
                <Typography className={classes.textProcess}>Chất lượng</Typography>
                <RatePointForm type='error' value={qualityValue}/>
                <Typography className={classes.numberProcess}>{qualityValue}</Typography>
            </div>
            <div className={classes.boxProcess}>
                <img  className={classes?.iconLeft} src={edit2}/>
                <Typography className={classes.textProcess}>Thái độ</Typography>
                <RatePointForm type='warning' value={attitudeValue}/>
                <Typography className={classes.numberProcess}>{attitudeValue}</Typography>
            </div>
            <div className={classes.boxProcess}>
                <img className={classes?.iconLeft} src={edit3}/>
                <Typography className={classes.textProcess}>Tiến độ</Typography>
                <RatePointForm type='success' value={processValue}/>
                <Typography className={classes.numberProcess}>{processValue}</Typography>
            </div>
        </div>
    );
}

export default ProcessTextInside;

const RatePointForm =(props)=>{
    const {type, value} = props;
    const classes = useStyles();
    const [blockComponent,setBlockComponent] = useState([]);
    const color = type==='success' ? '#16C06F' : 
        (type==='error' ? '#FF6650':'#F8BD13' );
    
    useEffect(()=>{
        handleBlockColor();
    },[type,value]);
    
    const handleBlockColor =()=>{
        const blockFull = Math.floor(value/1);
        const blockPart = (value - blockFull)>0 ? (value - blockFull)*10 : 0;
        const blockEmpty = blockFull<5 ? 5 - blockFull -(blockPart&&1) : 0;
        const tmpBlock = [];
        if(blockFull && blockFull>0){
            for (let i =0 ; i<blockFull;i++){
                tmpBlock.push(
                    <div className={classes.NormalBox}
                        style={{backgroundColor:color}}/>
                );
            }
        }
        if(blockPart){
            tmpBlock.push(
                <div className={classes.NormalBox}
                    style={{
                        background: 
                    `linear-gradient(to right,  ${color} ${blockPart}%,#C4C4C4 ${100-blockPart}%)`
                    }}
                />
            );
        }
        if(blockEmpty&& blockEmpty>0){
            for (let i =0 ; i<blockEmpty;i++){
                tmpBlock.push(
                    <div className={classes.NormalBox}/>
                );
            }
        }
        return setBlockComponent(tmpBlock);
    };

    return(
        <div className={classes.boxColor}>
            {
                blockComponent   
            }
            {/* <div className={classes.NormalBox}/>
            <div className={classes.NormalBox}/>
            <div className={classes.NormalBox}/>
            <div className={classes.NormalBox}/> */}
        </div>
    );
};