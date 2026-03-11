const found = new Set()

function clean(url){

  try{

    const u = new URL(url)

    u.searchParams.delete("bytestart")
    u.searchParams.delete("byteend")

    return u.toString()

  }catch{

    return url

  }

}

function username(){

  const el = document.querySelector("header a")

  if(!el) return "instagram"

  return el.innerText.replace("@","")

}

function detectVideo(url){

  const cleanUrl = clean(url)

  if(!cleanUrl.includes(".mp4")) return
  if(found.has(cleanUrl)) return

  found.add(cleanUrl)

  console.log("IG video detected:", cleanUrl)

  chrome.runtime.sendMessage({

    type:"download",
    url:cleanUrl,
    ext:"mp4",
    user:username(),
    folder:"story"

  })

}

//////////////////////////////////////////////////
// PerformanceObserver (main detector)
//////////////////////////////////////////////////

const perfObserver = new PerformanceObserver(list => {

  list.getEntries().forEach(entry => {

    const url = entry.name

    if(
      url.includes(".mp4") ||
      url.includes("video_dashinit") ||
      url.includes("dashinit")
    ){

      detectVideo(url)

    }

  })

})

perfObserver.observe({
  entryTypes:["resource"]
})

//////////////////////////////////////////////////
// fallback scan existing resources
//////////////////////////////////////////////////

performance.getEntriesByType("resource")
  .forEach(e=>{

    if(e.name.includes(".mp4")){

      detectVideo(e.name)

    }

  })

//////////////////////////////////////////////////
// fallback detect video tags
//////////////////////////////////////////////////

function scanVideos(){

  document.querySelectorAll("video").forEach(v=>{

    const src = v.currentSrc || v.src

    if(src) detectVideo(src)

    v.querySelectorAll("source").forEach(s=>{
      if(s.src) detectVideo(s.src)
    })

  })

}

scanVideos()

const observer = new MutationObserver(scanVideos)

observer.observe(document.body,{
  childList:true,
  subtree:true
})