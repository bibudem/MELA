//class qui regroupes les methodes utilisés souvent
import {formatDate} from "@angular/common";
import * as XLSX from "xlsx";
import {Observable} from "rxjs";

export class MethodesGlobal  {

  // Fonction utilitaire pour nettoyer une chaîne de caractères
  cleanString(val: string): string {
    return val
      .replace(/[\u00A0\u2000-\u200F]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }


  // Fonction pour convertir les nombres de dates Excel en format de date
  convertExcelDate(excelSerialDate: number | string): string {
    if (!excelSerialDate) {
      return '-';
    }

    if ((typeof excelSerialDate === 'string' || typeof excelSerialDate === 'number') && /^[0-9]{4}$/.test(String(excelSerialDate))) {
      return `${excelSerialDate}-01-01`;
    }

    const startDate = new Date(1900, 0, 1); // Le système Excel commence à cette date (1er janvier 1900)
    const date = new Date(startDate.getTime() + (Number(excelSerialDate) - 1) * 24 * 60 * 60 * 1000);
    return date.toISOString().split('T')[0]; // Renvoie la date au format 'YYYY-MM-DD'
  }

  convertPrixFormat(prix: string | number): string {
    if(typeof prix === 'undefined'){
      return '-';
    }
    if (typeof prix === 'number') {
      // Si le prix est un nombre, on le convertit en chaîne et remplace le point par une virgule
      return prix.toString().replace('.', ',');
    }
    if (typeof prix === 'string') {
      // Si le prix est déjà une chaîne, on remplace directement le point par une virgule
      return prix.replace('.', ',');
    }
    return prix; // Si ce n'est ni un nombre ni une chaîne, on retourne la valeur telle qu'elle est
  }


  //convertir string to int
  private router: any;
  convertNumber(value: string) {
    return parseInt(value);
  }
//prendre la valeur d'un input
  getValue(value:string){
    return value;
  }

  // Déterminer si le checkbox passé en paramètres est a Oui ou pas.
  hasValue(val: string): boolean {
    if (val =='Oui') return true;
    return false;
  }
  // Méthode appelée lorsque l'utilisateur
  checkedInput($event: any): void {
    let checked = $event.target.checked;
    $event.target.value='';
    if (checked) {
      $event.target.value='Oui';
    }
  }

  checkedResult(id:string): boolean {
    // @ts-ignore
    let checked = document.getElementById(id).checked;
    if (checked) {
     return true
    } else return false
  }

  //faire visible un element avec id
  afficher(id:string): void {
    let champ=document.getElementById(id);
    if(champ){
      champ.style.display = 'block';
    }
  }

  //faire invisible un element avec id
  nonAfficher(id:string): void {
    let champ=document.getElementById(id);
    if(champ){
      champ.style.display = 'none';
    }
  }
  //prendre la valeur de ng-select
  getValueNgSelect(val: any):any {
    //console.log("multiselect: ", val);
    return val;
  }
  //Changer l'url lors d'un clique
  async reload(url: string): Promise<boolean> {
    await this.router.navigateByUrl('.', { skipLocationChange: true });
    return this.router.navigateByUrl(url);
  }

  //convertir format date date jj/mm/aaaa to aaaa-mm-jj
  convertDate(dateString:string){
    var splitted = dateString.split("/", 3);
    let newDate=splitted[2]+'-'+splitted[1]+'-'+splitted[0]
      return newDate;
  }

  //convertir format date date jj/mm/aaaa to aaaa-mm-jj
  convertDateObjectToString(date:any){
    let month,day,year;
        if(typeof(date)=='string'){
          if(date!=''){
            return date;
          }
        }
        if(typeof(date)=='object'){
          month=date.month;
          day=date.day;
          year=date.year;

          if(date.month<10){
            month='0'+date.month;
          }
          if(date.day<10){
            day='0'+date.day;
          }
           //format yyyy-mm-dd
          return year+'-'+month+'-'+day;
        }
        return '';
  }

  stringToObjectDate(datePost:string){
    let dateNew:any={};
    //console.log(datePost);
    let splitted = datePost.split("-",3);
      dateNew.year=splitted[0];
      dateNew.month=splitted[1];
      dateNew.day=splitted[2];
    return dateNew;


  }
//validation des données dans les champs
  validationDonneesForm(values:any){
    let result =true
    for(let [key,value] of Object.entries(values)){
      if(value == ''){
        result = false;
      }
    }
    return result
  }

  obligatoireChamp(value:string){
    if(value==''){
      return false
    }
    return true
  }
  //valide la valeur si non null d'un cahmp
  isValueChamp(value:string, id:string):boolean{
      // @ts-ignore
      let input = document.getElementById(id);
      // @ts-ignore
      if (value == '') {
        // @ts-ignore
        input.style.setProperty('border', '1px solid red');
        return false
      }
      // @ts-ignore
      input.style.setProperty('border', '1px solid #aab2bd');
      //console.log(input);

    return true;
  }
//mask pour l'annees
  mask = {
    "annee":{
      guide: true,
      showMask: true,
      mask: [/\d/, /\d/, '/', /\d/, /\d/, '/', /\d/, /\d/, /\d/, /\d/]
    }

  };

  //exporter les données en format xlsx
  async ExportTOExcel(nomTableau:string, nomFile:string)
  {

    setTimeout(async function () {
      let dateNow=new Date().getUTCDate();
      /* table id is passed over here */
      let element = document.getElementById(nomTableau);
      const ws: XLSX.WorkSheet =XLSX.utils.table_to_sheet(element);

      /* generate workbook and add the worksheet */
      const wb: XLSX.WorkBook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, nomTableau+dateNow);

      /* save to file */
      XLSX.writeFile(wb, nomFile);
    }, 3000);

    //console.log(this.dataSource);

  }
  //cacher le menu pour non-admin
  ifAdminFunction(): boolean{
    let ifAdmin=sessionStorage.getItem('role');
    if (ifAdmin=='Admin') { return true; }
    else return false
  }

  //Ajouter la valeur pour l'input
  addValueInput(val:string,idInput:string){
    let id_log=document.getElementById(idInput)
    if(id_log)
    { // @ts-ignore
      id_log.value=val
    }
  }

  //creation de la date yyyy-mm-dd H:M:S
  dateCreator(){
    let dateStart = new Date().toLocaleDateString()+' '+new Date().getHours().toLocaleString()+':'+new Date().getUTCMinutes()+':'+new Date().getUTCSeconds()
    //let dateStart =new Date().getFullYear()+'-'+ new Date().getMonth()+'-'+new Date().getDay()+' '+new Date().getHours()+':'+new Date().getMinutes()+':'+new Date().getSeconds();
    return dateStart;
  }

  //si vide retourne '-'
  returnCharIfNull(val: string) {
    if (!val) {
      val = '-';
    } else {
      val = val.toString().trim();
    }
    return val;
  }

  //si vide retourne '-'
  viderInput(id:string){
    if(id)
      // @ts-ignore
      document.getElementById(id).value='';
  }
  //fonction utilise pour ajouté une pause dans les operations
  delay(timeInMillis: number): Promise<void> {
    return new Promise((resolve) => setTimeout(() => resolve(), timeInMillis));
  }

  returnValueInputId(id:string){
    // @ts-ignore
    let value=document.getElementById(id).value;
    if(value!='')
      return value.toString()
    else return ''
  }
  //prendre les valeurs d'un miltiselect
  multiValeurCreator(val:any){
    let result=''
    if(val){
      for(let v of val){
        result+=v+','
      }
    }
    return result
  }

  //creation du select d'année a partir de 2019
  anneeOptions(){
    let arrayAnnee:any = [];
    let anneeNow=new Date().getFullYear();
    let i=0;
    while(i <=(anneeNow-2019)){
      arrayAnnee[i]=anneeNow-i;
      i++;
    }
    return arrayAnnee;
  }

  //chercher la liste des fournisseurs
  async creerTbModes(liste:any,service:any){
    try {
      //creer la liste des plateforme
      let modes$: Observable<any>;
      modes$ = await service.allMode();

      modes$.toPromise().then(res => {
          for (let i in res) {
            liste[i]={
              "id":res[i].id,
              "nom":res[i].nom,
              "programmes":res[i].programmes,
              "dateA":res[i].dateA,
              "dateM":res[i].dateM
            }
          }
        });


    } catch(err) {
      console.error(`Error : ${err.Message}`);
    }
  }

  // Chercher la liste des fournisseurs
  async creerModesConsulter(liste: any, service: any) {
    try {
      // Créer la liste des modes
      const modes$ = await service.allMode().toPromise();

      // Remplir la liste avec les données obtenues
      modes$.forEach((mode: any) => {
        liste[mode.id] = {
          id: mode.id,
          nom: mode.nom,
          programmes: mode.programmes,
          dateA: mode.dateA,
          dateM: mode.dateM
        };
      });

      // Log pour vérifier que la liste est bien remplie
      console.log('Liste des modes de paiement:', liste);

    } catch (err) {
      console.error(`Erreur lors de la création des modes : ${err.message}`);
    }
  }

}
