import os

#get the current directory
path = "../images/GalleryImages/Stills"

#create an output file
outputFile = os.getcwd() + "\\filelist.xml"

#open the output file
FILE = open(outputFile, "w")
FILE.write("<images>\n")

#get the list of files in the directory
dirList=os.listdir(path)

#loop to print the name of each file in the dirList
for fname in dirList:
    FILE.write("\t<image>"+ path + "/" + fname + "</image>\n")

FILE.write("</images>\n")
#close the file
FILE.close()
