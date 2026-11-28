(function(){
// The LED boards' 5×7 dot font: every promotion board (home card, packs window, pricing page, rail badge)
// writes its offer and its countdown with it, one dot per lit cell, 6 cells per character.
var H={'0':'0E1113151911 0E','1':'040C040404040E','2':'0E110102040 81F','3':'1F020402011 10E','4':'02060A121F0202','5':'1F101E0101110E','6':'0608101E11110E',
  '7':'1F010204080808','8':'0E11110E11110E','9':'0E11110F01020C','A':'0E1111111F1111','B':'1E11111E11111E','C':'0E111010101 10E','D':'1C121111111 21C',
  'E':'1F10101E10101F','F':'1F10101E101010','G':'0E111017111 10F','H':'1111111F111111','I':'0E040404040 40E','J':'07020202021 20C','K':'11121418141211',
  'L':'1010101010101F','M':'111B1515111111','N':'11111915131111','O':'0E111111111 10E','P':'1E11111E101010','Q':'0E111111151 20D','R':'1E11111E141211',
  'S':'0F10100E01011E','T':'1F040404040404','U':'1111111111110E','V':'1111111111 0A04','W':'1111111515150A','X':'11110A040A1111','Y':'1111110A040404',
  'Z':'1F01020408101F','-':'0000001F000000','%':'18190204081303','+':'0004041F040400','€':'07081E081E0807',':':'000C0C000C0C00',' ':'00000000000000',
  'd':'01010D1311130D'};
function rows(c){var h=(H[c]||H[' ']).replace(/\s/g,''),r=[];for(var i=0;i<7;i++)r.push(parseInt(h.substr(i*2,2),16));return r;}
// the lit dots of a text starting at cell (x0, y0), as an SVG path of zero-length round strokes
function path(t,x0,y0){var p='';for(var i=0;i<t.length;i++){var r=rows(t[i]);for(var y=0;y<7;y++)for(var k=0;k<5;k++)if(r[y]&(16>>k))p+='M'+(x0+i*6+k)+' '+(y0+y)+'h0';}return p;}
// the first cell that centres a text on a board `w` cells wide
function x0(t,w){return Math.floor((w-(t.length*6-1))/2)+.5;}
window.ttLed={path:path,x0:x0,width:function(t){return t.length*6-1;}};
})();
