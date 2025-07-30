import { makeStyles } from '@material-ui/styles';
export default makeStyles((theme) => ({
    customWidth: {
        maxWidth: "410px !important",
        maxHeight:"250px !important",
        width:"100%",
        height:"100%",
        overflow:'auto',
        borderRadius: 10,
        padding:8,
    },
    boxIconEmoji:{
        display:'flex',
        gap:20,
        justifyContent: "center",
        alignItems: "center",
        padding: 8,
        "&:hover":{
            background:"#F5F5F5",
            borderRadius:8,
        },
        cursor:'pointer',
    },
    iconEmoji:{
        width:32,
        height:32,
        cursor:'pointer',
        
    },
    title:{
        fontFamily: "Roboto",
        fontStyle: "normal",
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        color: "#292d32",
        padding: 8,
        paddingBottom:0,
    },
    IconClick:{
        width:28,
        height:28,
        cursor:'pointer',
      
    },
    divIcon:{
        width: 32,
        height: 32,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        "&:hover":{
            background: "#F5F5F5",
            borderRadius: "50%",
        }
    }
}));
