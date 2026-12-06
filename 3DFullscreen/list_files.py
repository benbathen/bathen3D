import os

#get the current directory
path = "sourceimages/gallery_images/Stills"

#create an output file
outputFile = "sourceimages/gallery_images/Stills/filelist.xml"

#open the output file
FILE = open(outputFile, "w")
FILE.write("<images>\n")

#get the list of files in the directory
dirList=os.listdir(path)

#loop to print the name of each file in the dirList
for fname in dirList:
    if  fname.endswith("jpg"):
        FILE.write("\t<image>"+ path + "/" + fname + "</image>\n")
    elif fname.endswith("png"):
        FILE.write("\t<image>"+ path + "/" + fname + "</image>\n")
    else:
        print("ignoring this file: " + fname)

FILE.write("</images>\n")
#close the file
FILE.close()
