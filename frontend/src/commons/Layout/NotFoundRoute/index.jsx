import * as React from 'react';
import { Route } from 'react-router-dom';
import NotFoundComponents from '@helpers/NotFount';
 
function NotFoundLayoutRoute(props) {
    return (
        <Route path='/not-found' exact={true} component={NotFoundComponents} />
    );
}
 
export default NotFoundLayoutRoute;