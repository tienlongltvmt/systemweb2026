import  { makeStyles } from '@material-ui/core/styles';
export default makeStyles((theme)=>({
    titleDetail: {
        maxWidth:'200px',
        color: 'black',
        '&:hover': {
            cursor: 'pointer',
            textDecoration: 'none',
        },
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textOverflow: 'ellipsis',
    },
    TableCellContainer:{
        paddingTop: 0,
    },
    TitleContent:{
    },
    boxIcon:{
        margin: -8,
        display:'flex',
        alignItems: 'baseline',
    },
    iconEditStyle:{
        width:18,
        height:18,
        color:'#03a9f4',
    },
    iconEdit:{
        '&:hover': {
            backgroundColor:'initial',
        },
    },
    iconDelete:{
        '&:hover': {
            backgroundColor:'initial',
        },
    },
    iconEditDisable:{
        width:18,
        height:18,
        color: '#b3e5fc',
    },
    iconDeleteStyle:{
        width:20,
        height:20,
        color:'#F64E60',
    },
    iconDeleteDisable:{
        width:18,
        height:18,
        color:'#fab6be',
    }
}));