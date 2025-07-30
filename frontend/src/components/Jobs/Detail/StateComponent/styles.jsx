import { makeStyles } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    stateBefore:{
        position: 'absolute',
        top: '-20px',
        right: '5px',
        width:6,
        height:6,
        borderRadius:"100%",
        zIndex: 10,
        left: 4,
        top:8
    },
    textState:{
    position:'relative',
    fontWeight: 500,
    fontSize: 12,
    lineHeight: "14px",
   }
}));
