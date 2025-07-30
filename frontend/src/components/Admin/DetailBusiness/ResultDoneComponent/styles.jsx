import { makeStyles } from '@material-ui/core/styles';
import { colors } from '@constants/colors';

export default makeStyles((theme) => ({
    boxExpertise:{
        display:'flex',
        flexDirection:'column',
        width:'100%',
        gap:8
    },
    headingExpertise:{
        color:'#000',
        fontSize:16,
        fontWeight:500,
    },
    boxUserInfo:{
        display:'flex',
        width:'100%',
        border: '1px solid #E7E7E7',
        borderRadius: '4px',
        minHeight: '200px',
        padding:16,
        flexDirection: 'column',
        gap:8
    },
    title:{
        minWidth:150,
        fontSize: 12,
        fontWeight: 400,
    },
    boxDetail:{
        width:'100%',
        display:'flex',
        gap:8,
        '& .MuiTypography-root':{
            fontSize: 14,
            fontWeight: 400,
            color: 'rgb(0, 0, 0)'
        }
    },
    textTime:{
        fontSize: 12,
        fontWeight: 400,
        color:'#666666 !important'
    },
    uploadFileImage:{
        height: 24,
        width: 24,
    },
    textFile:{
        color: 'rgb(74, 144, 226) !important',
        textDecoration:'underline',
        cursor:'pointer'
    },
    listFileModal:{
        display:'flex',
        flexDirection:'column',
        gap:8,
        width:'100%',

    },
    textFileModal:{
        color: '#4A90E2'
    },
    iconFile:{
        width:20,
        height:20,
        cursor:'pointer',
    },
    list:{
        display:'flex',
        justifyContent:'space-between',
        width:'100%',
    },
    richText:{
        overflow:'auto',
        overflowY:'hidden',

    },loadMore:{
        color:'rgb(74, 144, 226) !important',
    },
    groupList:{
        display:'flex',
        alignItems:'center',
        gap:4
    }
}));