import { makeStyles, Theme } from '@material-ui/core/styles';

export default makeStyles((theme) => ({
    root: {
        width:'100%', 
        // backgroundColor:'#e8e5e5',
        // paddingLeft:'10px',
        display: 'block',
        overflow:'hidden',
        // paddingRight:'10px',
        height: '100vh'
    },
    title: {
        fontSize: 16,
        color:'red'
    },
    titleAction: {
        fontWeight: 600,
        fontSize: 16,
    },
    containerPage :{
        marginTop:  65,
        height:  window.innerHeight - 65,
        backgroundColor:'#fff',
        overflow:'auto',
    },
    containerPageAll: {
        marginTop:  65,
        height:  window.innerHeight - 65,
        backgroundColor:'#E5E5E5',
        overflow:'auto',      
        display:'relative',
        alignSelf: 'center',  
    },
    componentPage:{
        backgroundColor: '#E5E5E5',
        padding: 16,
        borderRadius: 5,
        // boxShadow: '0px 4px 4px rgba(0, 0, 0, 0.1)'
    },
    '@media (max-width: 1115px)': {
        componentPage: {
            paddingRight: 10
        }
    }
}));

