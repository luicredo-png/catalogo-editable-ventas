import {GET as getAccounting, PUT as putAccounting} from '../../accounting-landing/route';

export async function GET(request: Request) {
 return getAccounting(request);
}

export async function PUT(request: Request) {
 return putAccounting(request);
}
